# Architecture

muffin app follows Clean Architecture: HTTP code sits on the outside, business logic sits on the inside, and InversifyJS connects the two. The repo ships with one working example, `GET /welcome`.

## Layers

| Layer | Location | Responsibility | Status |
|---|---|---|---|
| Entry point | `index.ts` | Starts the server on port 3000 and handles shutdown | In use |
| App setup | `app/server.ts` | Builds the Fastify app: body parsing, routes, error handling | In use |
| Controller | `app/controller` | Handles HTTP requests and responses, calls use cases | In use |
| Use case | `app/usecase` | Runs one business action through `execute()` | In use |
| Repository | `app/repository` | Data access | Planned |
| Model | `app/model` | Data shapes | Planned |
| Service | `app/service` | Shared logic and external integrations | Planned |
| Middleware | `app/middleware` | Runs before a route handler, such as request logging | In use |
| Core | `core` | `Result<T>`, `HttpStatus`, response helpers, `BaseController`, routing and logger | In use |
| IoC | `app/ioc` | Dependency tokens and container bindings | In use |

Planned layers have path aliases in `tsconfig.json`, but their folders do not exist yet.

Dependencies point inward: controllers call use cases, and use cases will call repositories. Use cases do not import Fastify. They return a `Result<T>`, which is either a success with `data` or an error with `userMessage` and `status`.

## Dependency injection

Classes do not create their own dependencies. The Inversify container builds and injects them, in three steps.

1. Define a token in `app/ioc/types.ts`. TypeScript interfaces do not exist at runtime, so a symbol identifies the dependency.

   ```ts
   UseCase: {
       GetGreetingUseCase: Symbol("GetGreetingUseCase"),
   }
   ```

2. Bind the token to a class in `app/ioc/inversify-container.ts`.

   ```ts
   container.bind<IGetGreetingUseCase>(Types.UseCase.GetGreetingUseCase).to(GetGreetingUseCase);
   ```

3. Inject by token in the constructor of the class that needs it.

   ```ts
   constructor(
       @inject(Types.UseCase.GetGreetingUseCase) private getGreetingUseCase: IGetGreetingUseCase,
   ) {}
   ```

Mark use case classes with `@injectable()` so the container can construct them. Bindings are transient by default: each resolve creates a new instance. Controllers are resolved once at startup, so each controller and its dependencies live as long as the app. To swap an implementation, or use a fake in tests, rebind the token.

Middleware are Fastify `preHandler` hooks: either async functions, or functions that call `done`. Pass them to `@controller` to cover every route in a class, or to one route: `@httpGet('/', requestLogger)`.

## Request flow

```text
GET /welcome
  -> Fastify route
  -> requestLogger logs the request
  -> HomeController.index()
  -> GetGreetingUseCase.execute() returns Result<string>
  -> sendSuccessResponse() sends JSON
```

If a use case returns an error result, the controller calls `sendErrorResponse()` with its `status` and `userMessage`. It does not send the internal `error` object. Follow the same pattern in new controllers.

If code throws instead, `errorHandler` in `app/middleware/errorHandler.ts` logs the error and returns a generic 500 JSON response. Fastify client errors, such as malformed JSON, keep their own 4xx status and message. So do 4xx errors with `expose: true`; any other error is treated as internal.

Routes are registered at startup. Importing a controller file runs its `@controller` decorator. `registerRoutes()` in `core/http/routing.ts` then creates each controller through the container and adds its routes to Fastify. Routes declared on a parent class are included.

One controller instance serves every request. Do not store request data on a controller, use case or repository; pass it as method arguments.

## Logging

Use `logger` from `@/core/logger`, which writes JSON to standard output. Set `LOG_LEVEL` to change the level. With `NODE_ENV=production`, logs are buffered and written at 4 KB or after one second. A normal shutdown writes what is left, but a hard kill can lose the last lines.

## Adding a feature

1. Create the use case in `app/usecase`: an interface and an `@injectable()` class.
2. Add its token to `app/ioc/types.ts`.
3. Bind it in `app/ioc/inversify-container.ts`.
4. Create the controller in `app/controller`, extend `BaseController`, and inject the use case by token.
5. Import the controller in `app/server.ts`. Without this import, its routes are not registered.

Match the case of file names in imports. Linux file systems are case-sensitive, so a mismatch that works on macOS or Windows can break the build there.
