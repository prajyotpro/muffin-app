import { controller, httpGet } from "@/core/http/routing";
import Types from "../ioc/types";
import { IGetGreetingUseCase } from "@/usecase/getGreetingUseCase";
import { inject } from "inversify";
import { sendErrorResponse, sendSuccessResponse } from "@/core/common/response";
import { FastifyReply, FastifyRequest } from "fastify";
import { BaseController } from "@/core/controller/base";
import { requestLogger } from "@/middleware/logger";


@controller('/welcome')
export class HomeController extends BaseController {

    constructor(
        @inject(Types.UseCase.GetGreetingUseCase) private getGreetingUseCase: IGetGreetingUseCase,
    ) {
        super();
    }

    @httpGet('/', requestLogger)
    async index(req: FastifyRequest, reply: FastifyReply) {
        const result = await this.getGreetingUseCase.execute();
        if (!result.success) {
            return sendErrorResponse(reply, result.status, result.userMessage);
        }
        return sendSuccessResponse(reply, this.httpStatus.OK, result);
    }
}
