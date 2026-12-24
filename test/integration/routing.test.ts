import "reflect-metadata";

import chai, { expect } from "chai";
import chaiHttp from "chai-http";
import express, { NextFunction, Request, Response } from "express";
import { decorate, injectable } from "inversify";

import container from "@/ioc/inversify-container";
import { buildRouter, controller, httpDelete, httpGet, httpPatch, httpPost, httpPut } from "@/core/http/routing";

chai.use(chaiHttp);

let created = 0;
const mark = (name: string) => (req: Request, res: Response, next: NextFunction) => {
    res.locals.order = [...(res.locals.order ?? []), name];
    next();
};

class ParentController {
    inherited(req: Request, res: Response) { res.json("parent"); }
    overridden(req: Request, res: Response) { res.json("parent"); }
}

class RoutingTestController extends ParentController {
    private name = "instance";

    constructor() { super(); created++; }

    get(req: Request, res: Response) {
        res.json({ id: req.params.id, order: res.locals.order, name: this.name });
    }
    post(req: Request, res: Response) { res.json("post"); }
    put(req: Request, res: Response) { res.json("put"); }
    patch(req: Request, res: Response) { res.json("patch"); }
    remove(req: Request, res: Response) { res.json("delete"); }
    overridden(req: Request, res: Response) { res.json("child"); }
}

// Mocha lets newer Node versions parse test files directly, and Node cannot parse decorator
// syntax. Calling the decorators as functions has the same effect.
decorate(injectable(), ParentController);
httpGet("/inherited")(ParentController.prototype, "inherited");
httpGet("/overridden")(ParentController.prototype, "overridden");
httpGet("/items/:id", mark("route"))(RoutingTestController.prototype, "get");
httpPost("/items")(RoutingTestController.prototype, "post");
httpPut("/items")(RoutingTestController.prototype, "put");
httpPatch("/items")(RoutingTestController.prototype, "patch");
httpDelete("/items")(RoutingTestController.prototype, "remove");
controller("/routing-test", mark("controller"))(RoutingTestController);

describe("routing", () => {
    const app = express().use(buildRouter(container));

    it("passes params and runs controller middleware before route middleware", async () => {
        const res = await chai.request(app).get("/routing-test/items/42");

        expect(res.body).to.deep.equal({ id: "42", order: ["controller", "route"], name: "instance" });
    });

    it("supports each HTTP method", async () => {
        for (const method of ["post", "put", "patch", "delete"] as const) {
            const res = await chai.request(app)[method]("/routing-test/items");
            expect(res.body).to.equal(method);
        }
    });

    it("includes routes from parent classes and uses overridden methods", async () => {
        expect((await chai.request(app).get("/routing-test/inherited")).body).to.equal("parent");
        expect((await chai.request(app).get("/routing-test/overridden")).body).to.equal("child");
    });

    it("creates a controller once, not per request", async () => {
        const before = created;
        await chai.request(app).get("/routing-test/items/1");
        await chai.request(app).get("/routing-test/items/2");

        expect(created).to.equal(before);
    });
});
