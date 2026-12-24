import { FastifyReply, FastifyRequest } from "fastify";
import { HttpStatus } from "@/core/common/httpStatus";
import { sendErrorResponse } from "@/core/common/response";
import { logger } from "@/core/logger";

export const errorHandler = (err: any, req: FastifyRequest, reply: FastifyReply) => {
    // Only pass on client errors known to be safe: Fastify's own, such as malformed JSON,
    // and errors marked with `expose`. Other errors may carry internal details.
    const isSafe = err?.expose === true || String(err?.code).startsWith("FST_");

    if (isSafe && err.statusCode >= 400 && err.statusCode < 500) {
        return sendErrorResponse(reply, err.statusCode, err.message);
    }

    logger.error({ err }, "Unhandled error");
    return sendErrorResponse(reply, HttpStatus.INTERNAL_SERVER_ERROR, "Internal server error");
};

export const notFoundHandler = (req: FastifyRequest, reply: FastifyReply) =>
    sendErrorResponse(reply, HttpStatus.NOT_FOUND, "Not found");
