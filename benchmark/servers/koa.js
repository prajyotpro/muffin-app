const { execute, port } = require("./common");
const Koa = require("koa");
const { Router } = require("@koa/router");

const router = new Router().get("/welcome", async (ctx) => { ctx.body = await execute(); });
new Koa().use(router.routes()).listen(port);
