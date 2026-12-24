import { FastifyReply, FastifyRequest } from "fastify";
import { logger } from "@/core/logger";

export const requestLogger = (req: FastifyRequest, reply: FastifyReply, done: () => void) => {
    logger.info(
        {
            method: req.method,
            url: req.url.split("?", 1)[0],
            params: req.params,
            query: req.query,
        },
        "Request"
    );
    done();
};
