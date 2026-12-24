import { controller, httpGet } from "@/core/http/routing";
import Types from "../ioc/types";
import { IGetGreetingUseCase } from "@/usecase/getGreetingUseCase";
import { inject } from "inversify";
import { sendErrorResponse, sendSuccessResponse } from "@/core/common/response";
import { Request, Response } from "express";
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
    async index(req: Request, res: Response) {
        const result = await this.getGreetingUseCase.execute();
        if (!result.success) {
            return sendErrorResponse(res, result.status, result.userMessage);
        }
        return sendSuccessResponse(res, this.httpStatus.OK, result);
    }
}
