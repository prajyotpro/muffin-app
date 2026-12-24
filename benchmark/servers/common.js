// Every server returns this body from an async function, like muffin app's greeting use case.
exports.execute = async () => ({ success: true, data: "Welcome to muffin app!" });
exports.port = Number(process.env.PORT);

// Same logger settings and fields as muffin app in production. Undefined when logging is off.
if (process.env.LOG) {
    const pino = require("pino");
    const logger = pino(pino.destination({ dest: 1, sync: false, minLength: 4096, periodicFlush: 1000 }));
    exports.log = (method, url, params, query) => logger.info({ method, url, params, query }, "Request");
}
