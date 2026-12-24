import { NextFunction, Request, Response } from "express";
import { logger } from "@/core/logger";

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    logger.info(
        {
            method: req.method,
            url: req.path,
            params: req.params,
            query: req.query,
        },
        "Request"
    );
    next();
};
