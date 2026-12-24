import "reflect-metadata";

import chai, { expect } from "chai";
import chaiHttp from "chai-http";

import container from "@/ioc/inversify-container";
import Types from "@/ioc/types";
import { errorResult } from "@/core/common/result";
import { createApp } from "@/server";

chai.use(chaiHttp);

const appWithUseCase = (execute: () => Promise<unknown>) => {
    const child = container.createChild();
    child.bind(Types.UseCase.GetGreetingUseCase).toConstantValue({ execute });
    return createApp(child);
};

describe("server", () => {
    it("returns the greeting", async () => {
        const res = await chai.request(createApp(container)).get("/welcome");

        expect(res).to.have.status(200);
        expect(res.body).to.deep.equal({ success: true, data: "Welcome to muffin app!" });
    });

    it("returns the status and message of an error result, without the internal error", async () => {
        const app = appWithUseCase(async () => errorResult("Try later", 503, new Error("secret")));
        const res = await chai.request(app).get("/welcome");

        expect(res).to.have.status(503);
        expect(res.body).to.deep.equal({ message: "Try later" });
    });

    it("returns a generic 500 when a use case throws", async () => {
        const app = appWithUseCase(async () => { throw new Error("secret"); });
        const res = await chai.request(app).get("/welcome");

        expect(res).to.have.status(500);
        expect(res.body).to.deep.equal({ message: "Internal server error" });
    });

    it("returns 400 for malformed JSON", async () => {
        const res = await chai.request(createApp(container))
            .post("/welcome").set("content-type", "application/json").send("{bad");

        expect(res).to.have.status(400);
    });

    it("returns 404 for unknown routes and methods", async () => {
        expect(await chai.request(createApp(container)).get("/missing")).to.have.status(404);
        expect(await chai.request(createApp(container)).post("/welcome")).to.have.status(404);
    });
});
