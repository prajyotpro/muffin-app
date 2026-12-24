
<p align="center">
<img src="https://lh3.googleusercontent.com/u/1/drive-viewer/AITFw-za_-KcjXQwd4nAMNynUwmnoB3dSV4LSBKjnk6Bqs3kVykhObqn-ypHcWJefVWaDmQCj08Ab7L_5zcU9-7sWaBSnLfg7Q=w300-h300" alt="muffin app logo" />
</p>

# muffin app

### Description
muffin app is a lightweight yet scalable server-side API service development framework. It is topped with TypeScript and sweet layers of Clean Code Architecture.

Under the hood, muffin app makes use of Fastify and InversifyJS to build a SOLID foundation for your modern day web application


### Performance
muffin app is built on Fastify and adds controllers, dependency injection and error handling for about 6% of its throughput. In this benchmark it handles twice as many requests as Express.

| Server | Requests/s | p99 latency |
|---|---:|---:|
| Node.js http (no framework) | 147,648 | under 1 ms |
| Fastify | 141,248 | under 1 ms |
| **muffin app** | **132,768** | under 1 ms |
| Hono | 124,427 | under 1 ms |
| NestJS (Fastify) | 105,120 | under 1 ms |
| Koa | 85,771 | 1 ms |
| Express | 66,469 | 1 ms |
| NestJS (Express) | 59,024 | 1 ms |

With request logging on, which is the default for the example route:

| Server | Requests/s | p99 latency |
|---|---:|---:|
| Fastify | 102,176 | 1 ms |
| **muffin app** | **102,027** | 1 ms |
| Express | 55,013 | 1 ms |

Measured on 2026-12-24 with Node.js 26.15.1 on an Intel Core i5-12400. Each server ran as one process returning the same small JSON body to 64 connections. Figures are the median of 5 rounds of 3 seconds. Versions: Fastify 5.12.10, Hono 5.0.5, NestJS 12.7.6, Koa 3.3.1, Express 5.3.0.

This measures framework overhead only. In an app that calls a database or other services, the differences are much smaller. To run it yourself, see [Benchmark](Documentation.md#benchmark).

### Getting Started
[Documentation](Documentation.md)

### Architecture
[Architecture](Architecture.md)

### Changelog
[Changelog](CHANGELOG.md)
