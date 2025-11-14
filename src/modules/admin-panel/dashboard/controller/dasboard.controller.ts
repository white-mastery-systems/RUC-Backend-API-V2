import { Controller, Get, Query, ValidationPipe } from "@nestjs/common";
import { DashboardService } from "../service";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { MSG, TITLE } from "src/common/constants";
import { ObjectResponseDto } from "src/common/dtos";
import { Auth } from "src/common/decorators";
import { ApplicationListRequestDto } from "../dto/request/application-lis.request.dto";


@Auth()
@Controller('admin/dashboard')
export class DashboardController {
    constructor(
        private readonly service: DashboardService
    ){}


    // @Get('patient')
    // @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('patient') })
    // @ApiResponse({
    //         status: 200,
    //         description: MSG.COMMON.FETCH_ONE('patient'),
    //         type: ObjectResponseDto,
    // })
    // getPatient() {
    //     return this.service.getPatient();
    // }

    // @Get('application')
    // @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Application') })
    // @ApiResponse({
    //         status: 200,
    //         description: MSG.COMMON.FETCH_ONE('Application'),
    //         type: ObjectResponseDto,
    // })
    // getApplication(
    //     @Query() findData: ApplicationListRequestDto
    // ) {
    //     return this.service.getApplication(findData);
    // }

    // @Get('appuser')
    // @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('App user') })
    // @ApiResponse({
    //         status: 200,
    //         description: MSG.COMMON.FETCH_ONE('App user'),
    //         type: ObjectResponseDto,
    // })
    // getAppUser() {
    //     return this.service.getAppUser();
    // }


}