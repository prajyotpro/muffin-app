# Changelog

All notable changes to this project are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `npm start`, which runs the compiled app.
- Integration tests for routing and error handling.
- Shutdown on `SIGTERM` and `SIGINT` that finishes open requests first.

### Changed

- Breaking: `inversify-express-utils` is replaced by `core/http/routing.ts`. Import `controller` and `httpGet` from there. Handlers receive `(req, res, next)` and must send the response themselves.
- Breaking: controllers are created once at startup instead of on every request, so they must not keep request data.
- Breaking: middleware are plain Express functions. `LoggerMiddleware` is now `requestLogger`.
- Logs are JSON, written by pino, and buffered when `NODE_ENV` is `production`.
- The TypeScript target is ES2021.

### Fixed

- The output of `npm run build` starts. It previously failed on `@/` imports.

## [0.2.0] - 2026-12-24

### Added

- `BaseController` in `core/controller` and request logging through `LoggerMiddleware`.
- `errorHandler` middleware, which returns JSON for unhandled errors.
- `@/middleware/*` path alias.
- Architecture guide and this changelog.

### Changed

- Breaking: Node.js 20, or 22 and later, is required. Node.js 16 and 18 are no longer supported.
- Breaking: `app/core` moved to `core`, and `app/utils/response.ts` moved to `core/common/response.ts`.
- The greeting controller depends on the `IGetGreetingUseCase` interface instead of the concrete class.

### Fixed

- `GET /welcome` returns the error status and message when the use case fails, instead of always returning 200.
- The build works on case-sensitive file systems. `GetGreetingUseCase.ts` is now `getGreetingUseCase.ts`, matching its imports.

### Security

- Resolved all vulnerabilities reported by `npm audit` as of the release date.
- Unhandled errors no longer send stack traces and file paths to the client.

## [0.1.0] - 2023-08-15

### Added

- Express and InversifyJS starter written in TypeScript, with a `GET /welcome` example.
