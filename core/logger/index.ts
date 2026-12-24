import pino from "pino";

const isProduction = process.env.NODE_ENV === "production";
const isTest = process.env.TEST === "true";

// In production, logs are buffered and written at 4 KB or after one second, whichever is first.
// pino flushes the buffer on a normal exit, but a hard kill can lose the last lines.
export const logger = pino(
    { level: process.env.LOG_LEVEL || (isTest ? "silent" : "info") },
    pino.destination({
        dest: 1,
        sync: !isProduction,
        ...(isProduction && { minLength: 4096, periodicFlush: 1000 }),
    })
);
