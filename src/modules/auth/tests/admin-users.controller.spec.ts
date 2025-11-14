import { Test, TestingModule } from '@nestjs/testing';
import { AdminUsersController } from '../controller/admin-users.controller';
import { AdminUsersService } from '../service/admin-users.service';
import { LoginRequestDto, changePwdRequestDto, ForgotPasswordRequesstDto, OtpRequestDto } from '../dto';
import { StringResponseDto } from 'src/common/dtos';

describe('AdminUsersController', () => {
  let controller: AdminUsersController;
  let service: AdminUsersService;

  const mockService = {
    login: jest.fn(),
    forgotRequest: jest.fn(),
    verfiyOtp: jest.fn(),
    resetPassword: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminUsersController],
      providers: [{ provide: AdminUsersService, useValue: mockService }],
    }).compile();

    controller = module.get<AdminUsersController>(AdminUsersController);
    service = module.get<AdminUsersService>(AdminUsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should call service.login and return token', async () => {
      const dto: LoginRequestDto = { email: 'test@mail.com', password: '123456' } as LoginRequestDto;
      const req = { headers: {}, socket: {} };
      const expected: StringResponseDto = { message: 'Login successful', data: 'jwt_token' };

      mockService.login.mockResolvedValue(expected);

      const result = await controller.login(dto, req);

      expect(result).toEqual(expected);
      expect(service.login).toHaveBeenCalledWith(dto, req);
    });
  });

  describe('forgotRequest', () => {
    it('should call service.forgotRequest and return success message', async () => {
      const dto: ForgotPasswordRequesstDto = { email: 'user@mail.com' };
      const expected: StringResponseDto = { message: 'OTP sent successfully' };

      mockService.forgotRequest.mockResolvedValue(expected);

      const result = await controller.forgotRequest(dto);

      expect(result).toEqual(expected);
      expect(service.forgotRequest).toHaveBeenCalledWith(dto.email);
    });
  });

  describe('otpVerify', () => {
    it('should call service.verfiyOtp and return success message', async () => {
      const dto: OtpRequestDto = { email: 'user@mail.com', otp: '123456' };
      const expected: StringResponseDto = { message: 'OTP verified successfully' };

      mockService.verfiyOtp.mockResolvedValue(expected);

      const result = await controller.otpVerify(dto);

      expect(result).toEqual(expected);
      expect(service.verfiyOtp).toHaveBeenCalledWith(dto);
    });
  });

  describe('changePassword', () => {
    it('should call service.resetPassword and return success message', async () => {
      const dto: changePwdRequestDto = { token: 'abcd1234', password: 'newPass123' };
      const expected: StringResponseDto = { message: 'Password reset successfully' };

      mockService.resetPassword.mockResolvedValue(expected);

      const result = await controller.changePassword(dto);

      expect(result).toEqual(expected);
      expect(service.resetPassword).toHaveBeenCalledWith(dto);
    });
  });
});
