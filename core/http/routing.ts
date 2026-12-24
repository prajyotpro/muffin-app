import { NextFunction, Request, RequestHandler, Response, Router } from "express";
import { Container, decorate, injectable } from "inversify";

type HttpMethod = "get" | "post" | "put" | "patch" | "delete";
type Constructor = new (...args: any[]) => any;
type Route = { method: HttpMethod; path: string; key: string; middleware: RequestHandler[] };

const ROUTES = Symbol("routes");
const controllers: { target: Constructor; path: string; middleware: RequestHandler[] }[] = [];

/** Registers a class as a controller. Importing its file is enough to add its routes. */
export const controller = (path: string, ...middleware: RequestHandler[]) => (target: Constructor) => {
    decorate(injectable(), target);
    controllers.push({ target, path, middleware });
};

const route = (method: HttpMethod) =>
    (path: string, ...middleware: RequestHandler[]) =>
        (prototype: object, key: string) => {
            const routes: Route[] = Reflect.getOwnMetadata(ROUTES, prototype) ?? [];
            Reflect.defineMetadata(ROUTES, [...routes, { method, path, key, middleware }], prototype);
        };

export const httpGet = route("get");
export const httpPost = route("post");
export const httpPut = route("put");
export const httpPatch = route("patch");
export const httpDelete = route("delete");

// Includes routes declared on parent classes. Child routes come first, so they win on the same path.
const getRoutes = (prototype: object | null): Route[] =>
    prototype
        ? [...(Reflect.getOwnMetadata(ROUTES, prototype) ?? []), ...getRoutes(Object.getPrototypeOf(prototype))]
        : [];

/**
 * Creates each controller once and adds its routes to a router.
 * The same instance serves every request, so controllers and their dependencies
 * must not keep per-request state.
 */
export const buildRouter = (container: Container): Router => {
    const router = Router();

    for (const { target, path, middleware } of controllers) {
        const instance = container.resolve<any>(target);

        for (const { method, path: routePath, key, middleware: routeMiddleware } of getRoutes(target.prototype)) {
            // Express 4 does not catch rejected promises, so pass them to the error handler.
            const handler = async (req: Request, res: Response, next: NextFunction) => {
                try {
                    await instance[key](req, res, next);
                } catch (err) {
                    next(err);
                }
            };
            router[method](path + routePath, ...middleware, ...routeMiddleware, handler);
        }
    }

    return router;
};
