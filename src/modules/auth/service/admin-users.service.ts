import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common';
import { LoginRequestDto, changePwdRequestDto, OtpRequestDto } from '../dto';
import { JwtService } from '@nestjs/jwt';
import { ObjectResponseDto, StringResponseDto } from 'src/common/dtos';
import { MSG } from 'src/common/constants';
import { passwordHash, generateOTP, comparePassword } from 'src/utils';
import { Types } from 'mongoose';
import { EmailService } from 'src/shared/email/email.service';

import { AdminUsersRepository, LoginHistoryRepository } from '../repository';
import { plainToInstance } from 'class-transformer';
import { AdminRoles, LoginStatus } from 'src/common/schemas';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { ACTIVITY } from 'src/common/constants/activity.constants';

@Injectable()
export class AdminUsersService {
    constructor(
        private readonly adminUsersRepository: AdminUsersRepository,
        private readonly emailService: EmailService,
        private readonly jwtService: JwtService,
        private readonly loginHistoryRepository: LoginHistoryRepository,
        private readonly activityLogService: ActivityLogService,
    ) { }

    async login(LoginRequestDto: LoginRequestDto, req): Promise<StringResponseDto> {
        try {
            const { email, password } = LoginRequestDto;

            const user = await this.adminUsersRepository.findByEmail(email);
            if (!user) throw new NotFoundException(MSG.AUTH_ERROR.INVALID_EMAIL);

            if (!user.isActive)
                throw new ForbiddenException('Your account is inactive. Please contact support.');

            const isMatch = await comparePassword(password, user.password);
            if (!isMatch)
                throw new UnauthorizedException(MSG.AUTH_ERROR.INVALID_PASSWORD);

            const payload = {
                id: user._id,
                email: email,
                sessionKey: user.sessionKey,
                userName: user.name,
                type: 'AdminUser',
                userRoleId: user.userRoleId
            };

            const userAgent = req.headers['user-agent'] || 'Unknown';
            const ip = req.headers['x-forwarded-for']?.toString().split(',')[0].trim() || req.socket.remoteAddress || 'Unknown';

            const token = this.jwtService.sign(payload, { expiresIn: '1d' });

            await this.loginHistoryRepository.create({ userId: user._id, ipAddress: ip, userAgent, status: LoginStatus.SUCCESS });
                await this.activityLogService.logActivity(
                    user._id as string,
                    ACTIVITY.AUTH.LOGIN.action,
                    ACTIVITY.AUTH.LOGIN.description,
                );
            return { message: MSG.AUTH.LOGIN, data: token };
        } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async tokenVerify(token: string): Promise<StringResponseDto> {
        try {
            const user = await this.adminUsersRepository.tokenVerify(token);
            if (!user) throw new NotFoundException(MSG.AUTH_ERROR.INALID_TOKEN);

            const ONE_DAY = 24 * 60 * 60 * 1000;
            const currentTime = new Date();
            const otpSentTime = user.resetTokenExpiry
                ? user.resetTokenExpiry
                : new Date();
            if (currentTime.getTime() - otpSentTime.getTime() > ONE_DAY) {
                throw new BadRequestException(MSG.AUTH_ERROR.OTP_EXPIRED);
            }
            return { message: MSG.AUTH.VERIFY_TOKEN };
        } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async forgotRequest(email: string): Promise<StringResponseDto> {
        try {
            const userData = await this.adminUsersRepository.findByEmail(email);
            if (!userData) throw new NotFoundException(MSG.AUTH_ERROR.INVALID_EMAIL);

            const otp = await generateOTP();
            await this.adminUsersRepository.updateForgotRequest(
                userData._id as Types.ObjectId,
                otp,
            );

            await this.emailService.otpMail(userData, otp);

                  await this.activityLogService.logActivity(
        userData._id as string,
        ACTIVITY.AUTH.FORGOT_REQUEST.action,
        ACTIVITY.AUTH.FORGOT_REQUEST.description,
      );
            return { message: MSG.AUTH.FORGOT_REQUEST };
        } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async verfiyOtp(otpRequestDto: OtpRequestDto): Promise<StringResponseDto> {
        try {
            const { otp, email } = otpRequestDto;
            const user = await this.adminUsersRepository.findByEmail(email);
            if (!user) throw new NotFoundException(MSG.AUTH_ERROR.INVALID_EMAIL);

            // Check if OTP is correct
            // if (user.otp !== otp) {
            //     throw new BadRequestException(MSG.AUTH_ERROR.INVALID_OTP);
            // }

            // Check if forgotRequestAt is valid
            if (!user.forgotRequestAt) {
                throw new BadRequestException('Password froget request not found');
            }

            // Check if OTP is expired (more than 30 minutes old)
            const OTP_EXPIRATION_MINUTES = 30;
            const otpSentTime = new Date(user.forgotRequestAt);

            if (isNaN(otpSentTime.getTime())) {
                throw new BadRequestException(MSG.AUTH_ERROR.OTP_EXPIRED);
            }

            const currentTime = new Date();
            if (
                currentTime.getTime() - otpSentTime.getTime() >
                OTP_EXPIRATION_MINUTES * 60 * 1000
            ) {
                throw new BadRequestException(MSG.AUTH_ERROR.OTP_EXPIRED);
            }

            const token_payload = {
                _id: user._id,
                email: user.email,
                mobile: user.mobile,
            };
            const resetToken = this.jwtService.sign(token_payload);
            const updateData = {
                resetToken: resetToken,
                resetTokenExpiry: new Date(),
                _id: user._id,
            };
            // console.log('updateddate', updateData);

            await this.adminUsersRepository.otpUpdate(updateData);

                  await this.activityLogService.logActivity(
        user._id as string,
        ACTIVITY.AUTH.VERIFY_OTP.action,
        ACTIVITY.AUTH.VERIFY_OTP.description,
      );

            return { message: MSG.AUTH.VERIFY_OTP, data: resetToken };
        } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async resetPassword(
        changePwdRequestDto: changePwdRequestDto,
    ): Promise<StringResponseDto> {
        try {
            const user = await this.adminUsersRepository.tokenVerify(
                changePwdRequestDto.token,
            );
            if (!user) throw new NotFoundException(MSG.AUTH_ERROR.INALID_TOKEN);

            changePwdRequestDto.password = await passwordHash(
                10,
                changePwdRequestDto.password,
            );

            const updateData = {
                password: changePwdRequestDto.password,
                _id: user._id ? user._id.toString() : '',
            };

            const updateUser = await this.adminUsersRepository.findOneAndUpdate(updateData);
            if (!updateUser)
                throw new UnprocessableEntityException(MSG.AUTH_ERROR.INVALID);
                  await this.activityLogService.logActivity(
        user._id as string,
        ACTIVITY.AUTH.RESET_PASSWORD.action,
        ACTIVITY.AUTH.RESET_PASSWORD.description,
      );
            return { message: MSG.AUTH.CHANGE_PWD };
        } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async findByIdAndSessionKey(
    id: any,
    sessionKey: string,
  ): Promise<ObjectResponseDto<any>> {
    try {
      const user = await this.adminUsersRepository.findByIdAndSessionkey(
        id,
        sessionKey,
      );
      if (!user)
        throw new ConflictException(MSG.ERROR.NOT_FOUND('User'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('User'),
        user,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getUserRoleData(roleId: string): Promise<AdminRoles | null> {
    try {
      const role = await this.adminUsersRepository.getUserRoleData(roleId);
      return role;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }
}
