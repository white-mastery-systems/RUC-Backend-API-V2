import {
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AdminUsersService } from '../service';
import { AdminUserRepository, AdminRoleRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { MSG } from 'src/common/constants';
import {
  passwordHash,
  comparePassword,
  getPaginationMetadata,
  generateSessionKey,
} from 'src/utils';
import { AdminUserResponseDto } from '../dto';

// ✅ Mock all utility functions
jest.mock('src/utils', () => ({
  passwordHash: jest.fn(async () => 'hashed_password'),
  generateSessionKey: jest.fn(() => 'session_key'),
  comparePassword: jest.fn(async (a, b) => a === b),
  getPaginationMetadata: jest.fn(() => ({
    totalRecords: 1,
    recordCount: 1,
    totalPages: 1,
    currentPage: 1,
  })),
}));

describe('AdminUsersService', () => {
  let service: AdminUsersService;
  let repo: jest.Mocked<AdminUserRepository>;
  let roleRepo: jest.Mocked<AdminRoleRepository>;
  let fileService: jest.Mocked<FileUploadService>;
  let activityService: jest.Mocked<ActivityLogService>;

  const mockUser = { _id: '123', email: 'test@example.com', password: 'old' };
  const mockUserDetails = { id: 'admin123' };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminUsersService,
        {
          provide: AdminUserRepository,
          useValue: {
            findByEmail: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            getAll: jest.fn(),
            getPaginated: jest.fn(),
            statusUpdate: jest.fn(),
            updatePwd: jest.fn(),
          },
        },
        {
          provide: AdminRoleRepository,
          useValue: { findOne: jest.fn() },
        },
        {
          provide: FileUploadService,
          useValue: { saveFilesLocally: jest.fn() },
        },
        {
          provide: ActivityLogService,
          useValue: { logActivity: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(AdminUsersService);
    repo = module.get(AdminUserRepository) as jest.Mocked<AdminUserRepository>;
    roleRepo = module.get(AdminRoleRepository) as jest.Mocked<AdminRoleRepository>;
    fileService = module.get(FileUploadService) as jest.Mocked<FileUploadService>;
    activityService = module.get(ActivityLogService) as jest.Mocked<ActivityLogService>;
  });

  afterEach(() => jest.clearAllMocks());

  // ------------------------
  // ✅ CREATE
  // ------------------------
  describe('create', () => {
    it('should create a new admin user successfully', async () => {
      repo.findByEmail.mockResolvedValue(false);
      roleRepo.findOne.mockResolvedValue(true as any);
      repo.create.mockResolvedValue(mockUser as any);

      const dto = { email: 'test@example.com', password: '1234', userRoleId: 'role1' };
      const result = await service.create(dto as any, mockUserDetails);

      expect(result.message).toBe(MSG.COMMON.CREATE('Admin User'));
      expect(passwordHash).toHaveBeenCalled();
      expect(activityService.logActivity).toHaveBeenCalled();
    });

    it('should throw conflict if email exists', async () => {
      repo.findByEmail.mockResolvedValue(true);
      await expect(service.create({ email: 'a' } as any, mockUserDetails)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw conflict if role not found', async () => {
      repo.findByEmail.mockResolvedValue(false);
      roleRepo.findOne.mockResolvedValue(null);
      await expect(
        service.create({ email: 'a', userRoleId: '1' } as any, mockUserDetails),
      ).rejects.toThrow(ConflictException);
    });
  });

  // ------------------------
  // ✅ FIND ONE
  // ------------------------
  describe('findOne', () => {
    it('should return admin user data', async () => {
      repo.findOne.mockResolvedValue(mockUser as any);
      const res = await service.findOne('123', '999');
      expect(res.data).toBeInstanceOf(AdminUserResponseDto);
    });

    it('should throw NotFoundException if same userId', async () => {
      await expect(service.findOne('1', '1')).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if not found', async () => {
      repo.findOne.mockResolvedValue(null);
      await expect(service.findOne('1', '2')).rejects.toThrow(NotFoundException);
    });
  });

  // ------------------------
  // ✅ UPDATE
  // ------------------------
  describe('update', () => {
    it('should update user successfully', async () => {
      repo.findOne.mockResolvedValue(mockUser as any);
      roleRepo.findOne.mockResolvedValue(true as any);
      repo.update.mockResolvedValue(mockUser as any);

      const result = await service.update(
        { _id: '123', userRoleId: '1', password: 'new' } as any,
        mockUserDetails,
      );
      expect(result.message).toBe(MSG.COMMON.UPDATE('Admin User'));
      expect(activityService.logActivity).toHaveBeenCalled();
    });

    it('should throw error if user not found', async () => {
      repo.findOne.mockResolvedValue(null);
      await expect(service.update({ _id: '1' } as any, mockUserDetails)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ------------------------
  // ✅ STATUS UPDATE
  // ------------------------
  describe('statusUpdate', () => {
    it('should update status successfully', async () => {
      repo.statusUpdate.mockResolvedValue(mockUser as any);
      const result = await service.statusUpdate({ _id: '1', isActive: true } as any, 'admin1');
      expect(result.message).toBe(MSG.COMMON.STATUS_UPDATE('Admin User'));
      expect(activityService.logActivity).toHaveBeenCalled();
    });
  });

  // ------------------------
  // ✅ CHANGE PASSWORD
  // ------------------------
  describe('changePassword', () => {
    it('should update password successfully', async () => {
      repo.findOne.mockResolvedValue(mockUser as any);
      repo.updatePwd.mockResolvedValue(mockUser as any);
      const dto = { oldPassword: 'old', newPassword: 'new' };
      const res = await service.changePassword(dto as any, '123');
      expect(res.message).toBe(MSG.COMMON.UPDATE('Password'));
    });

    it('should throw BadRequest if same passwords', async () => {
      const dto = { oldPassword: 'same', newPassword: 'same' };
      await expect(service.changePassword(dto as any, '1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequest if old password invalid', async () => {
      repo.findOne.mockResolvedValue(mockUser as any);
      (comparePassword as jest.Mock).mockResolvedValue(false);
      await expect(
        service.changePassword({ oldPassword: 'x', newPassword: 'y' } as any, '1'),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
