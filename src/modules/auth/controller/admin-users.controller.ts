import { Body, Controller, Post, Req, ValidationPipe, Res } from '@nestjs/common';
import { LoginRequestDto, changePwdRequestDto, ForgotPasswordRequesstDto, OtpRequestDto } from '../dto';
import { AdminUsersService } from '../service';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { StringResponseDto } from 'src/common/dtos';
import { MSG, TITLE } from 'src/common/constants';
import { FastifyRequest, FastifyReply } from "fastify";

@Controller('auth/admin')
export class AdminUsersController {
    constructor(private readonly adminUsersService: AdminUsersService) { }

    @Post("login")
    @ApiOperation({ summary: TITLE.AUTH.WEB_LOGIN })
    @ApiResponse({
        status: 200,
        description: MSG.AUTH.LOGIN,
        type: StringResponseDto,
    })
    async login(
        @Body(ValidationPipe) loginRequestDto: LoginRequestDto,
        @Req() req: FastifyRequest,
        @Res({ passthrough: true }) reply: FastifyReply,
    ) {
        return this.adminUsersService.login(loginRequestDto, req, reply);
    }

    @Post('forgot-password')
    @ApiOperation({ summary: TITLE.AUTH.FORGOT_REQUEST })
    @ApiResponse({
        status: 200,
        description: MSG.AUTH.FORGOT_REQUEST,
        type: StringResponseDto,
    })
    async forgotRequest(
        @Body(ValidationPipe) otpRequestDto: ForgotPasswordRequesstDto,
    ) {
        return this.adminUsersService.forgotRequest(otpRequestDto.email);
    }

    @Post('verify-otp')
    @ApiOperation({ summary: TITLE.AUTH.VERIFY_TOKEN })
    @ApiResponse({
        status: 200,
        description: MSG.AUTH.VERIFY_TOKEN,
        type: StringResponseDto,
    })
    async otpVerify(@Body(ValidationPipe) otpRequestDto: OtpRequestDto) {
        return await this.adminUsersService.verfiyOtp(otpRequestDto);
    }

    @Post('reset-password')
    @ApiOperation({ summary: TITLE.AUTH.CHANGE_PWD })
    @ApiResponse({
        status: 200,
        description: MSG.AUTH.CHANGE_PWD,
        type: StringResponseDto,
    })
    async changePassword(@Body() changePwdRequestDto: changePwdRequestDto) {
        return await this.adminUsersService.resetPassword(changePwdRequestDto);
    }
}
