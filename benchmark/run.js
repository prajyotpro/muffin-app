// Usage: node run.js [rounds] [seconds]
// Runs one server at a time and prints the median of all rounds as markdown tables.
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const ROUNDS = Number(process.argv[2]) || 5;
const SECONDS = Number(process.argv[3]) || 5;
const CONNECTIONS = 64;
const BODY = '{"success":true,"data":"Welcome to muffin app!"}';
const MUFFIN = path.join(__dirname, "../.build/index.js");
const server = (name) => path.join(__dirname, "servers", `${name}.js`);

const GROUPS = {
    "Without request logging": {
        "muffin app": [MUFFIN, { LOG_LEVEL: "silent" }],
        "Node.js http (no framework)": [server("http")],
        "Fastify": [server("fastify")],
        "Hono": [server("hono")],
        "Koa": [server("koa")],
        "Express": [server("express")],
        "NestJS (Fastify)": [server("nest"), { ADAPTER: "fastify" }],
        "NestJS (Express)": [server("nest")],
    },
    "With request logging (pino)": {
        "muffin app": [MUFFIN],
        "Fastify": [server("fastify"), { LOG: "1" }],
        "Express": [server("express"), { LOG: "1" }],
    },
};

// On Linux with enough cores, keep the server and the load generator on separate CPUs.
const pin = process.platform === "linux" && os.cpus().length >= 8;
const LAST_CPU = os.cpus().length - 1;
const start = (cpus, args, options) =>
    pin ? spawn("taskset", ["-c", cpus, process.execPath, ...args], options) : spawn(process.execPath, args, options);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
let port = 4100;

const load = (url, seconds) => new Promise((resolve, reject) => {
    const args = [require.resolve("autocannon"), "-j", "-w", "4", "-c", String(CONNECTIONS), "-d", String(seconds), url];
    const child = start(`4-${LAST_CPU}`, args, { stdio: ["ignore", "pipe", "ignore"] });
    let output = "";
    child.stdout.on("data", (chunk) => { output += chunk; });
    child.on("close", () => {
        try { resolve(JSON.parse(output)); } catch { reject(new Error("autocannon returned no result")); }
    });
});

async function measure(name, [file, env = {}]) {
    const url = `http://127.0.0.1:${++port}/welcome`;
    const logFile = path.join(os.tmpdir(), `muffin-benchmark-${process.pid}.log`);
    const log = fs.openSync(logFile, "w");
    const child = start("2,3", [file], {
        env: { ...process.env, NODE_ENV: "production", PORT: String(port), ...env },
        stdio: ["ignore", log, "inherit"],
    });
    const exited = new Promise((resolve) => child.on("exit", resolve));

    try {
        let response;
        for (let i = 0; i < 100 && !response; i++) {
            await sleep(50);
            response = await fetch(url).catch(() => undefined);
        }
        if (response?.status !== 200 || (await response.text()) !== BODY) {
            throw new Error(`${name}: wrong or missing response`);
        }
        await load(url, 2); // warm up
        const result = await load(url, SECONDS);
        if (result.non2xx || result.errors) {
            throw new Error(`${name}: ${result.non2xx + result.errors} failed requests`);
        }
        return { rps: result.requests.average, p99: result.latency.p99 };
    } finally {
        child.kill();
        await exited;
        fs.closeSync(log);
        fs.rmSync(logFile, { force: true });
    }
}

(async () => {
    if (!fs.existsSync(MUFFIN)) {
        throw new Error("Run `npm run build` in the project root first");
    }
    console.log(`Node.js ${process.version}, ${os.cpus()[0].model}, ${CONNECTIONS} connections, ${ROUNDS} rounds of ${SECONDS}s${pin ? ", pinned CPUs" : ""}`);

    for (const [title, servers] of Object.entries(GROUPS)) {
        const results = {};
        for (let round = 0; round < ROUNDS; round++) {
            // Rotate the order so that no server always runs first or last.
            const names = Object.keys(servers);
            for (let i = 0; i < names.length; i++) {
                const name = names[(i + round) % names.length];
                (results[name] ??= []).push(await measure(name, servers[name]));
            }
        }
        const rows = Object.entries(results).map(([name, runs]) => {
            const rps = runs.map((run) => run.rps);
            return { name, rps: median(rps), min: Math.min(...rps), max: Math.max(...rps), p99: median(runs.map((run) => run.p99)) };
        }).sort((a, b) => b.rps - a.rps);

        const format = (value) => Math.round(value).toLocaleString("en-US");
        console.log(`\n${title}\n\n| Server | Requests/s | Range | p99 latency |\n|---|---:|---:|---:|`);
        for (const { name, rps, min, max, p99 } of rows) {
            console.log(`| ${name} | ${format(rps)} | ${format(min)} to ${format(max)} | ${p99} ms |`);
        }
    }
})().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
