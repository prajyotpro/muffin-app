require("reflect-metadata");
const { execute, port } = require("./common");
const { Controller, Get, Inject, Injectable, Module } = require("@nestjs/common");
const { NestFactory } = require("@nestjs/core");

class UseCase { execute() { return execute(); } }
Injectable()(UseCase);

class WelcomeController {
    constructor(useCase) { this.useCase = useCase; }
    async index() { return this.useCase.execute(); }
}
Inject(UseCase)(WelcomeController, undefined, 0);
Get()(WelcomeController.prototype, "index", Object.getOwnPropertyDescriptor(WelcomeController.prototype, "index"));
Controller("welcome")(WelcomeController);

class AppModule {}
Module({ controllers: [WelcomeController], providers: [UseCase] })(AppModule);

(async () => {
    const options = { logger: false };
    const app = process.env.ADAPTER === "fastify"
        ? await NestFactory.create(AppModule, new (require("@nestjs/platform-fastify").FastifyAdapter)(), options)
        : await NestFactory.create(AppModule, options);
    await app.listen(port, "0.0.0.0");
})();
