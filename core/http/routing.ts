import { FastifyInstance, FastifyReply, FastifyRequest, preHandlerAsyncHookHandler, preHandlerHookHandler } from "fastify";
import { Container, decorate, injectable } from "inversify";

export type Middleware = preHandlerHookHandler | preHandlerAsyncHookHandler;

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type Constructor = new (...args: any[]) => any;
type Route = { method: HttpMethod; path: string; key: string; middleware: Middleware[] };

const ROUTES = Symbol("routes");
const controllers: { target: Constructor; path: string; middleware: Middleware[] }[] = [];

/** Registers a class as a controller. Importing its file is enough to add its routes. */
export const controller = (path: string, ...middleware: Middleware[]) => (target: Constructor) => {
    decorate(injectable(), target);
    controllers.push({ target, path, middleware });
};

const route = (method: HttpMethod) =>
    (path: string, ...middleware: Middleware[]) =>
        (prototype: object, key: string) => {
            const routes: Route[] = Reflect.getOwnMetadata(ROUTES, prototype) ?? [];
            Reflect.defineMetadata(ROUTES, [...routes, { method, path, key, middleware }], prototype);
        };

export const httpGet = route("GET");
export const httpPost = route("POST");
export const httpPut = route("PUT");
export const httpPatch = route("PATCH");
export const httpDelete = route("DELETE");

// Includes routes declared on parent classes. A child route replaces a parent route
// with the same method and path.
const getRoutes = (prototype: object | null): Route[] => {
    if (!prototype) {
        return [];
    }
    const own: Route[] = Reflect.getOwnMetadata(ROUTES, prototype) ?? [];
    const inherited = getRoutes(Object.getPrototypeOf(prototype)).filter(
        (parent) => !own.some(({ method, path }) => method === parent.method && path === parent.path)
    );
    return [...own, ...inherited];
};

/**
 * Creates each controller once and adds its routes to the app.
 * The same instance serves every request, so controllers and their dependencies
 * must not keep per-request state.
 */
export const registerRoutes = (app: FastifyInstance, container: Container) => {
    for (const { target, path, middleware } of controllers) {
        const instance = container.resolve<any>(target);

        for (const route of getRoutes(target.prototype)) {
            app.route({
                method: route.method,
                url: (path + route.path).replace(/\/+$/, "") || "/",
                preHandler: [...middleware, ...route.middleware],
                handler: (req: FastifyRequest, reply: FastifyReply) => instance[route.key](req, reply),
            });
        }
    }
};
