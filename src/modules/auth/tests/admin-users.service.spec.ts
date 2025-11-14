import { Test, TestingModule } from '@nestjs/testing';
import { AdminUsersService } from '../service/admin-users.service';
import { AdminUsersRepository, LoginHistoryRepository } from '../repository';
import { EmailService } from 'src/shared/email/email.service';
import { JwtService } from '@nestjs/jwt';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import {
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { LoginRequestDto, OtpRequestDto, changePwdRequestDto } from '../dto';
import { MSG } from 'src/common/constants';
import { LoginStatus } from 'src/common/schemas';

// 🧩 Mock all util functions used in the service
jest.mock('src/utils', () => ({
  comparePassword: jest.fn().mockResolvedValue(true),
  passwordHash: jest.fn().mockResolvedValue('hashedPassword'),
  generateOTP: jest.fn().mockResolvedValue(123456),
}));

describe('AdminUsersService', () => {
  let service: AdminUsersService;
  let repo: jest.Mocked<AdminUsersRepository>;
  let emailService: jest.Mocked<EmailService>;
  let jwtService: jest.Mocked<JwtService>;
  let loginRepo: jest.Mocked<LoginHistoryRepository>;
  let activityService: jest.Mocked<ActivityLogService>;

  const mockRepo = {
    findByEmail: jest.fn(),
    updateForgotRequest: jest.fn(),
    otpUpdate: jest.fn(),
    tokenVerify: jest.fn(),
    findOneAndUpdate: jest.fn(),
    findByIdAndSessionkey: jest.fn(),
  } as unknown as jest.Mocked<AdminUsersRepository>;

  const mockEmailService = {
    otpMail: jest.fn(),
  } as unknown as jest.Mocked<EmailService>;

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('jwt_token'),
  } as unknown as jest.Mocked<JwtService>;

  const mockLoginRepo = {
    create: jest.fn(),
  } as unknown as jest.Mocked<LoginHistoryRepository>;

  const mockActivityService = {
    logActivity: jest.fn(),
  } as unknown as jest.Mocked<ActivityLogService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminUsersService,
        { provide: AdminUsersRepository, useValue: mockRepo },
        { provide: EmailService, useValue: mockEmailService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: LoginHistoryRepository, useValue: mockLoginRepo },
        { provide: ActivityLogService, useValue: mockActivityService },
      ],
    }).compile();

    service = module.get(AdminUsersService);
    repo = module.get(AdminUsersRepository);
    emailService = module.get(EmailService);
    jwtService = module.get(JwtService);
    loginRepo = module.get(LoginHistoryRepository);
    activityService = module.get(ActivityLogService);
  });

  afterEach(() => jest.clearAllMocks());

  // ---------- LOGIN ----------
  describe('login', () => {
    const reqMock = { headers: {}, socket: { remoteAddress: '127.0.0.1' } };
    const dto: LoginRequestDto = { email: 'admin@mail.com', password: 'pass123' } as any;

    it('should throw NotFoundException if user not found', async () => {
      repo.findByEmail.mockResolvedValue(null);
      await expect(service.login(dto, reqMock)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if user inactive', async () => {
      repo.findByEmail.mockResolvedValue({ isActive: false } as any);
      await expect(service.login(dto, reqMock)).rejects.toThrow(ForbiddenException);
    });

    it('should throw UnauthorizedException if password invalid', async () => {
      const { comparePassword } = require('src/utils');
      comparePassword.mockResolvedValue(false);
      repo.findByEmail.mockResolvedValue({ isActive: true, password: 'abc', _id: '1' } as any);
      await expect(service.login(dto, reqMock)).rejects.toThrow(UnauthorizedException);
    });

    it('should login successfully', async () => {
      const { comparePassword } = require('src/utils');
      comparePassword.mockResolvedValue(true); // ✅ ensure success
      repo.findByEmail.mockResolvedValue({
        _id: '1',
        email: 'admin@mail.com',
        password: 'hashed',
        isActive: true,
        sessionKey: 'abc',
        name: 'Admin',
      } as any);

      const result = await service.login(dto, reqMock);

      expect(result.data).toBe('jwt_token');
      expect(loginRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ status: LoginStatus.SUCCESS }),
      );
      expect(activityService.logActivity).toHaveBeenCalled();
    });
  });

  // ---------- FORGOT PASSWORD ----------
  describe('forgotRequest', () => {
    it('should throw NotFoundException if user not found', async () => {
      repo.findByEmail.mockResolvedValue(null);
      await expect(service.forgotRequest('no@mail.com')).rejects.toThrow(NotFoundException);
    });

    it('should send OTP and email', async () => {
      repo.findByEmail.mockResolvedValue({ _id: '1', email: 'user@mail.com', name: 'User' } as any);
      const result = await service.forgotRequest('user@mail.com');

      expect(result.message).toBe(MSG.AUTH.FORGOT_REQUEST);
      expect(repo.updateForgotRequest).toHaveBeenCalled();
      expect(emailService.otpMail).toHaveBeenCalled();
      expect(activityService.logActivity).toHaveBeenCalled();
    });
  });

  // ---------- VERIFY OTP ----------
  describe('verfiyOtp', () => {
    const dto: OtpRequestDto = { email: 'user@mail.com', otp: 123456 } as any;

    it('should throw NotFoundException if user not found', async () => {
      repo.findByEmail.mockResolvedValue(null);
      await expect(service.verfiyOtp(dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if forgotRequestAt missing', async () => {
      repo.findByEmail.mockResolvedValue({ forgotRequestAt: null } as any);
      await expect(service.verfiyOtp(dto)).rejects.toThrow(BadRequestException);
    });

    it('should return reset token if OTP verified', async () => {
      repo.findByEmail.mockResolvedValue({
        _id: '1',
        email: 'user@mail.com',
        forgotRequestAt: new Date(),
      } as any);

      const result = await service.verfiyOtp(dto);
      expect(result.data).toBe('jwt_token');
      expect(repo.otpUpdate).toHaveBeenCalled();
      expect(activityService.logActivity).toHaveBeenCalled();
    });
  });

  // ---------- RESET PASSWORD ----------
  describe('resetPassword', () => {
    const dto: changePwdRequestDto = { token: 'token123', password: 'newpass' } as any;

    it('should throw NotFoundException if token invalid', async () => {
      repo.tokenVerify.mockResolvedValue(null);
      await expect(service.resetPassword(dto)).rejects.toThrow(NotFoundException);
    });

    it('should reset password successfully', async () => {
      repo.tokenVerify.mockResolvedValue({ _id: '1' } as any);
      repo.findOneAndUpdate.mockResolvedValue(true);

      const result = await service.resetPassword(dto);

      expect(result.message).toBe(MSG.AUTH.CHANGE_PWD);
      expect(repo.findOneAndUpdate).toHaveBeenCalled();
      expect(activityService.logActivity).toHaveBeenCalled();
    });
  });

  // ---------- FIND BY ID AND SESSION KEY ----------
  describe('findByIdAndSessionKey', () => {
    it('should throw ConflictException if user not found', async () => {
      repo.findByIdAndSessionkey.mockResolvedValue(null);
      await expect(service.findByIdAndSessionKey('1', 'key')).rejects.toThrow(ConflictException);
    });

    it('should return user object if found', async () => {
      repo.findByIdAndSessionkey.mockResolvedValue({ _id: '1', name: 'Admin' } as any);
      const result = await service.findByIdAndSessionKey('1', 'key');
      expect(result.data.name).toBe('Admin');
    });
  });
});
