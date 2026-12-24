import "reflect-metadata";

import formbody from "@fastify/formbody";
import fastify from "fastify";
import { Container } from "inversify";

import { registerRoutes } from "@/core/http/routing";
import { errorHandler, notFoundHandler } from "@/middleware/errorHandler";

// Import every controller here to register its routes.
import "@/controller/greeting";

export const createApp = (container: Container) => {
    const app = fastify({ routerOptions: { ignoreTrailingSlash: true } });

    app.setErrorHandler(errorHandler);
    app.setNotFoundHandler(notFoundHandler);
    app.register(formbody);
    registerRoutes(app, container);

    return app;
};
