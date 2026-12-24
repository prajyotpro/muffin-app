const { execute, port } = require("./common");
const { Hono } = require("hono");
const { serve } = require("@hono/node-server");

const app = new Hono().get("/welcome", async (c) => c.json(await execute()));
serve({ fetch: app.fetch, port });
