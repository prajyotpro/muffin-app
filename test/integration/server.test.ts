import "reflect-metadata";

import { expect } from "chai";

import container from "@/ioc/inversify-container";
import Types from "@/ioc/types";
import { errorResult } from "@/core/common/result";
import { createApp } from "@/server";

const appWithUseCase = (execute: () => Promise<unknown>) => {
    const child = container.createChild();
    child.bind(Types.UseCase.GetGreetingUseCase).toConstantValue({ execute });
    return createApp(child);
};

const throwing = (error: Error) => appWithUseCase(async () => { throw error; });

describe("server", () => {
    it("returns the greeting, with or without a trailing slash", async () => {
        for (const url of ["/welcome", "/welcome/", "/welcome?a=1"]) {
            const res = await createApp(container).inject(url);

            expect(res.statusCode).to.equal(200);
            expect(res.json()).to.deep.equal({ success: true, data: "Welcome to muffin app!" });
        }
    });

    it("returns the status and message of an error result, without the internal error", async () => {
        const app = appWithUseCase(async () => errorResult("Try later", 503, new Error("secret")));
        const res = await app.inject("/welcome");

        expect(res.statusCode).to.equal(503);
        expect(res.json()).to.deep.equal({ message: "Try later" });
    });

    it("returns a generic 500 when a use case throws", async () => {
        const res = await throwing(new Error("secret")).inject("/welcome");

        expect(res.statusCode).to.equal(500);
        expect(res.json()).to.deep.equal({ message: "Internal server error" });
    });

    it("hides the message of a 4xx error that is not marked safe", async () => {
        const res = await throwing(Object.assign(new Error("secret"), { statusCode: 404 })).inject("/welcome");

        expect(res.statusCode).to.equal(500);
        expect(res.json()).to.deep.equal({ message: "Internal server error" });
    });

    it("passes on a 4xx error marked with expose", async () => {
        const res = await throwing(Object.assign(new Error("Bad id"), { statusCode: 422, expose: true })).inject("/welcome");

        expect(res.statusCode).to.equal(422);
        expect(res.json()).to.deep.equal({ message: "Bad id" });
    });

    it("returns 404 for unknown routes and methods", async () => {
        for (const request of [{ url: "/missing" }, { method: "POST", url: "/welcome" }] as const) {
            const res = await createApp(container).inject(request);

            expect(res.statusCode).to.equal(404);
            expect(res.json()).to.deep.equal({ message: "Not found" });
        }
    });
});
