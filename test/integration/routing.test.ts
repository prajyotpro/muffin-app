import "reflect-metadata";

import { expect } from "chai";
import { FastifyReply, FastifyRequest } from "fastify";
import { decorate, injectable } from "inversify";

import container from "@/ioc/inversify-container";
import { controller, httpDelete, httpGet, httpPatch, httpPost, httpPut } from "@/core/http/routing";
import { createApp } from "@/server";

let created = 0;
const order: string[] = [];
const mark = (name: string) => async () => { order.push(name); };
const deny = async (req: FastifyRequest, reply: FastifyReply) => reply.code(403).send({ message: "Denied" });

class ParentController {
    async inherited() { return { from: "parent" }; }
    async overridden() { return { from: "parent" }; }
    async replaced() { return { from: "parent" }; }
}

class RoutingTestController extends ParentController {
    private name = "instance";

    constructor() { super(); created++; }

    async get(req: FastifyRequest) { return { params: req.params, name: this.name }; }
    async echo(req: FastifyRequest) { return { method: req.method, body: req.body }; }
    async overridden() { return { from: "child" }; }
    async replacement() { return { from: "child" }; }
    async unreachable() { return { from: "handler" }; }
}

// Mocha lets newer Node versions parse test files directly, and Node cannot parse decorator
// syntax. Calling the decorators as functions has the same effect.
decorate(injectable(), ParentController);
httpGet("/inherited")(ParentController.prototype, "inherited");
httpGet("/overridden")(ParentController.prototype, "overridden");
httpGet("/replaced")(ParentController.prototype, "replaced");
httpGet("/items/:id", mark("route"))(RoutingTestController.prototype, "get");
httpGet("/replaced")(RoutingTestController.prototype, "replacement");
httpGet("/denied", deny)(RoutingTestController.prototype, "unreachable");
httpPost("/items")(RoutingTestController.prototype, "echo");
httpPut("/items")(RoutingTestController.prototype, "echo");
httpPatch("/items")(RoutingTestController.prototype, "echo");
httpDelete("/items")(RoutingTestController.prototype, "echo");
controller("/routing-test", mark("controller"))(RoutingTestController);

describe("routing", () => {
    const app = createApp(container);
    beforeEach(() => { order.length = 0; });

    it("passes params and runs controller middleware before route middleware", async () => {
        const res = await app.inject("/routing-test/items/42");

        expect(res.json()).to.deep.equal({ params: { id: "42" }, name: "instance" });
        expect(order).to.deep.equal(["controller", "route"]);
    });

    it("lets middleware end the request", async () => {
        const res = await app.inject("/routing-test/denied");

        expect(res.statusCode).to.equal(403);
        expect(res.json()).to.deep.equal({ message: "Denied" });
    });

    it("supports each HTTP method with JSON and form bodies", async () => {
        for (const method of ["POST", "PUT", "PATCH", "DELETE"] as const) {
            const json = await app.inject({ method, url: "/routing-test/items", payload: { a: "1" } });
            expect(json.json()).to.deep.equal({ method, body: { a: "1" } });
        }
        const form = await app.inject({
            method: "POST",
            url: "/routing-test/items",
            headers: { "content-type": "application/x-www-form-urlencoded" },
            payload: "a=1",
        });
        expect(form.json()).to.deep.equal({ method: "POST", body: { a: "1" } });
    });

    it("returns 400 for malformed JSON", async () => {
        const res = await app.inject({
            method: "POST",
            url: "/routing-test/items",
            headers: { "content-type": "application/json" },
            payload: "{bad",
        });

        expect(res.statusCode).to.equal(400);
        expect(res.json()).to.have.property("message");
    });

    it("includes parent routes, and child methods and routes win", async () => {
        expect((await app.inject("/routing-test/inherited")).json()).to.deep.equal({ from: "parent" });
        expect((await app.inject("/routing-test/overridden")).json()).to.deep.equal({ from: "child" });
        expect((await app.inject("/routing-test/replaced")).json()).to.deep.equal({ from: "child" });
    });

    it("creates a controller once, not per request", async () => {
        const before = created;
        await app.inject("/routing-test/items/1");
        await app.inject("/routing-test/items/2");

        expect(created).to.equal(before);
    });
});
