import { FastifyReply } from "fastify";
import { HttpStatus } from "./httpStatus";

export const sendErrorResponse = (
    reply: FastifyReply,
    status: HttpStatus,
    // Replace message's type to be only "string[]".
    // Let's standardize all the existing APIs to support sending the list of errors.
    message: string | string[]
) => {
    return reply.code(status).send({ message });
};

export const sendSuccessResponse = <T>(
    reply: FastifyReply,
    status: HttpStatus,
    data: T
) => {
    return reply.code(status).send(data);
};
