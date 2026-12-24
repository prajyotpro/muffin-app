const { execute, port, log } = require("./common");
const app = require("fastify")();

const preHandler = log && ((req, reply, done) => {
    log(req.method, req.url.split("?", 1)[0], req.params, req.query);
    done();
});
app.get("/welcome", { preHandler }, async () => execute());
app.listen({ port, host: "0.0.0.0" });
