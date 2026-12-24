import { NextFunction, Request, Response } from "express";
import { HttpStatus } from "@/core/common/httpStatus";
import { sendErrorResponse } from "@/core/common/response";
import { logger } from "@/core/logger";

// Express only treats a handler with four parameters as an error handler.
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        return next(err);
    }

    // Client errors such as malformed JSON from body-parser are marked safe to expose.
    if (err?.expose === true && err.status >= 400 && err.status < 500) {
        return sendErrorResponse(res, err.status, err.message);
    }

    logger.error({ err }, "Unhandled error");
    return sendErrorResponse(res, HttpStatus.INTERNAL_SERVER_ERROR, "Internal server error");
};
