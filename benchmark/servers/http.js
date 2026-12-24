const { execute, port } = require("./common");

require("node:http").createServer(async (req, res) => {
    if (req.method !== "GET" || req.url !== "/welcome") {
        return res.writeHead(404).end();
    }
    const body = JSON.stringify(await execute());
    res.writeHead(200, { "content-type": "application/json; charset=utf-8", "content-length": Buffer.byteLength(body) });
    res.end(body);
}).listen(port);
