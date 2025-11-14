import { Test, TestingModule } from '@nestjs/testing';
import { AdminRolesService } from '../service';
import { AdminRoleRepository } from '../repository';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { ConflictException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { MSG, ACTIVITY } from 'src/common/constants';

describe('AdminRolesService', () => {
  let service: AdminRolesService;
  let repo: jest.Mocked<AdminRoleRepository>;
  let activity: jest.Mocked<ActivityLogService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminRolesService,
        {
          provide: AdminRoleRepository,
          useValue: {
            findByName: jest.fn(),
            create: jest.fn(),
            getAll: jest.fn(),
            getPaginated: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            statusUpdate: jest.fn(),
            delete: jest.fn(),
            getPermissionBasedList: jest.fn(),
          },
        },
        {
          provide: ActivityLogService,
          useValue: { logActivity: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(AdminRolesService);
    repo = module.get(AdminRoleRepository) as jest.Mocked<AdminRoleRepository>;
    activity = module.get(ActivityLogService) as jest.Mocked<ActivityLogService>;
  });

  afterEach(() => jest.clearAllMocks());

  describe('create', () => {
    it('should throw ConflictException if role exists', async () => {
      repo.findByName.mockResolvedValue(true);
      await expect(service.create({ name: 'Admin' } as any, 'user123')).rejects.toThrow(ConflictException);
    });

    it('should create role successfully', async () => {
      repo.findByName.mockResolvedValue(false);
      repo.create.mockResolvedValue({ _id: '1', name: 'Admin' } as any);
      const res = await service.create({ name: 'Admin' } as any, 'user123');
      expect(res.message).toBe(MSG.COMMON.CREATE('Role'));
      expect(activity.logActivity).toHaveBeenCalledWith(
        'user123',
        ACTIVITY.ROLE.CREATE.action,
        ACTIVITY.ROLE.CREATE.description,
      );
    });
  });

  describe('getAll', () => {
    it('should throw NotFoundException if no roles found', async () => {
      repo.getAll.mockResolvedValue(null);
      await expect(service.getAll()).rejects.toThrow(NotFoundException);
    });

    it('should return list of roles', async () => {
      repo.getAll.mockResolvedValue([{ _id: '1', name: 'Admin' }] as any);
      const result = await service.getAll();
      expect(result.data[0].name).toBe('Admin');
    });
  });

  describe('getPaginated', () => {
    it('should throw NotFoundException if result empty', async () => {
      repo.getPaginated.mockResolvedValue(null as any);
      await expect(service.getPaginated({ skip: 0, limit: 10 } as any, {})).rejects.toThrow(NotFoundException);
    });

    it('should return paginated result', async () => {
      repo.getPaginated.mockResolvedValue({
        count: 1,
        list: [{ _id: '1', name: 'Admin' }],
      } as any);
      const result = await service.getPaginated({ skip: 0, limit: 10 } as any, {});
      expect(result.data.list.length).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException if not found', async () => {
      repo.findOne.mockResolvedValue(null);
      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
    });

    it('should return single role', async () => {
      repo.findOne.mockResolvedValue({ _id: '1', name: 'Admin' } as any);
      const result = await service.findOne('1');
      expect(result.data.name).toBe('Admin');
    });
  });

  describe('update', () => {
    it('should update successfully', async () => {
      repo.update.mockResolvedValue({ _id: '1', name: 'Editor' } as any);
      const res = await service.update({ _id: '1', name: 'Editor' } as any, 'user123');
      expect(res.message).toBe(MSG.COMMON.UPDATE('Role'));
    });

    it('should throw error when repo returns null', async () => {
      repo.update.mockResolvedValue(null);
      await expect(service.update({ _id: '1' } as any, 'user123')).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('statusUpdate', () => {
    it('should update status successfully', async () => {
      repo.statusUpdate.mockResolvedValue({ _id: '1' } as any);
      const res = await service.statusUpdate({ _id: '1', isActive: true } as any, 'user123');
      expect(res.message).toBe(MSG.COMMON.STATUS_UPDATE('Role'));
    });
  });

  describe('delete', () => {
    it('should delete successfully', async () => {
      repo.delete.mockResolvedValue({ _id: '1' } as any);
      const res = await service.delete('1', 'user123');
      expect(res.message).toBe(MSG.COMMON.DELETE('Role'));
    });

    it('should throw InternalServerErrorException when repo fails', async () => {
      repo.delete.mockResolvedValue(null);
      await expect(service.delete('1', 'user123')).rejects.toThrow(InternalServerErrorException);
    });
  });
});
