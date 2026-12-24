import "reflect-metadata";

import * as bodyParser from "body-parser";
import express from "express";
import { Container } from "inversify";

import { buildRouter } from "@/core/http/routing";
import { errorHandler } from "@/middleware/errorHandler";

// Import every controller here to register its routes.
import "@/controller/greeting";

export const createApp = (container: Container) => {
    const app = express();

    app.use(bodyParser.urlencoded({ extended: true }));
    app.use(bodyParser.json());
    app.use(buildRouter(container));
    app.use(errorHandler);

    return app;
};
