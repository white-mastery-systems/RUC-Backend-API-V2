import { Test, TestingModule } from '@nestjs/testing';
import { SportsCategoryService } from '../service';
import { SportsCategoryRepository } from '../repository';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { MSG } from 'src/common/constants';

describe('SportsCategoryService', () => {
  let service: SportsCategoryService;
  let repo: jest.Mocked<SportsCategoryRepository>;
  let activity: jest.Mocked<ActivityLogService>;

  const dummyId = '507f1f77bcf86cd799439011';
  const userId = 'user123';

  const mockRepo: any = {
    findByName: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    getAll: jest.fn(),
    getPaginated: jest.fn(),
    update: jest.fn(),
    statusUpdate: jest.fn(),
    delete: jest.fn(),
    createPlayerFormat: jest.fn(),
    updatePlayerFormat: jest.fn(),
  };

  const mockActivity: any = {
    logActivity: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SportsCategoryService,
        { provide: SportsCategoryRepository, useValue: mockRepo },
        { provide: ActivityLogService, useValue: mockActivity },
      ],
    }).compile();

    service = module.get<SportsCategoryService>(SportsCategoryService);
    repo = module.get(SportsCategoryRepository);
    activity = module.get(ActivityLogService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ---------- CREATE ----------
  describe('create', () => {
    it('should create a category successfully', async () => {
      const dto = { name: 'Cricket' };
      repo.findByName.mockResolvedValue([]);
      repo.create.mockResolvedValue({ _id: dummyId, name: 'Cricket', isActive: true } as any);

      const result = await service.create(dto as any, userId);

      expect(repo.findByName).toHaveBeenCalled();
      expect(repo.create).toHaveBeenCalled();
      expect(activity.logActivity).toHaveBeenCalled();
      expect(result.message).toBe(MSG.COMMON.CREATE('Sports Category'));
    });

    it('should throw ConflictException if name exists', async () => {
      repo.findByName.mockResolvedValue([{ _id: dummyId } as any]);
      const dto = { name: 'Cricket' };

      await expect(service.create(dto as any, userId)).rejects.toThrow(ConflictException);
    });
  });

  // ---------- GET ALL ----------
  describe('getAll', () => {
    it('should return all categories', async () => {
      repo.getAll.mockResolvedValue([{ name: 'Cricket', isActive: true } as any]);
      const result = await service.getAll();
      expect(result.data).toHaveLength(1);
    });

    it('should throw NotFoundException when not found', async () => {
      repo.getAll.mockResolvedValue(null as any);
      await expect(service.getAll()).rejects.toThrow(NotFoundException);
    });
  });

  // ---------- GET PAGINATED ----------
  describe('getPaginated', () => {
    it('should return paginated categories', async () => {
      repo.getPaginated.mockResolvedValue({ list: [], count: 0 } as any);
      const result = await service.getPaginated({ limit: 10, skip: 0 } as any);
      expect(repo.getPaginated).toHaveBeenCalled();
     expect(result.data.list).toEqual([]);
    expect(result.data.meta).toEqual({
  currentPage: 1,
  recordCount: 0,
  recordsPerPage: 10,
  totalPages: 0,
  totalRecords: 0,
});

    });
  });

  // ---------- FIND ONE ----------
  describe('findOne', () => {
    it('should return one category', async () => {
      repo.findOne.mockResolvedValue({ _id: dummyId, name: 'Football' } as any);
      const result = await service.findOne(dummyId);
      expect(repo.findOne).toHaveBeenCalledWith(dummyId);
      expect(result.data.name).toBe('Football');
    });

    it('should throw NotFoundException when not found', async () => {
      repo.findOne.mockResolvedValue(null as any);
      await expect(service.findOne(dummyId)).rejects.toThrow(NotFoundException);
    });
  });

  // ---------- UPDATE ----------
  describe('update', () => {
    it('should update successfully', async () => {
      const dto = { _id: dummyId, name: 'Updated' };
      repo.findByName.mockResolvedValue([]);
      repo.update.mockResolvedValue({ _id: dummyId, name: 'Updated' } as any);

      const result = await service.update(dto as any, userId);
      expect(repo.update).toHaveBeenCalled();
      expect(activity.logActivity).toHaveBeenCalled();
      expect(result.data.name).toBe('Updated');
    });

    it('should throw ConflictException if name already exists', async () => {
      repo.findByName.mockResolvedValue([{ _id: dummyId } as any]);
      const dto = { _id: dummyId, name: 'Cricket' };
      await expect(service.update(dto as any, userId)).rejects.toThrow(ConflictException);
    });
  });

  // ---------- STATUS UPDATE ----------
  describe('statusUpdate', () => {
    it('should update status', async () => {
      repo.statusUpdate.mockResolvedValue({ _id: dummyId, isActive: false } as any);
      const dto = { _id: dummyId, isActive: false };
      const result = await service.statusUpdate(dto as any, userId);
      expect(repo.statusUpdate).toHaveBeenCalled();
      expect(activity.logActivity).toHaveBeenCalled();
      expect(result.message).toBe(MSG.COMMON.STATUS_UPDATE('Sports Category'));
    });

    it('should throw InternalServerErrorException when null', async () => {
      repo.statusUpdate.mockResolvedValue(null as any);
      const dto = { _id: dummyId, isActive: false };
      await expect(service.statusUpdate(dto as any, userId)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  // ---------- DELETE ----------
  describe('delete', () => {
    it('should delete successfully', async () => {
      repo.delete.mockResolvedValue(true as any);
      const result = await service.delete(dummyId, userId);
      expect(repo.delete).toHaveBeenCalled();
      expect(activity.logActivity).toHaveBeenCalled();
      expect(result.message).toBe(MSG.COMMON.DELETE('Sports Category'));
    });

    it('should throw ConflictException if delete fails', async () => {
      repo.delete.mockResolvedValue(false as any);
      await expect(service.delete(dummyId, userId)).rejects.toThrow(ConflictException);
    });
  });

  // ---------- CREATE PLAYER FORMAT ----------
  describe('createPlayerFormat', () => {
    it('should create player format', async () => {
      repo.findOne.mockResolvedValue({ _id: dummyId, playerFormats: [] } as any);
      repo.createPlayerFormat.mockResolvedValue({ _id: dummyId } as any);
      const dto = { categoryId: dummyId, formatName: 'Singles' };

      const result = await service.createPlayerFormat(dto as any, userId);
      expect(repo.createPlayerFormat).toHaveBeenCalled();
      expect(activity.logActivity).toHaveBeenCalled();
      expect(result.message).toBe(MSG.COMMON.CREATE('player Formats'));
    });

    it('should throw ConflictException if already exists', async () => {
      repo.findOne.mockResolvedValue({
        _id: dummyId,
        playerFormats: [{ formatName: 'Singles', type: 'solo', memberCount: 1 }],
      } as any);
      const dto = { categoryId: dummyId, formatName: 'Singles' };

      await expect(service.createPlayerFormat(dto as any, userId)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  // ---------- UPDATE PLAYER FORMAT ----------
  describe('UpdatePlayerFormat', () => {
    it('should update player format', async () => {
      const dto = { categoryId: dummyId, _id: 'pf1', formatName: 'Doubles' };
      repo.findOne.mockResolvedValue({
        _id: dummyId,
        playerFormats: [{ _id: 'pf1', formatName: 'Singles', type: 'solo', memberCount: 1 }],
      } as any);
      repo.updatePlayerFormat.mockResolvedValue({ _id: dummyId } as any);

      const result = await service.UpdatePlayerFormat(dto as any, userId);
      expect(repo.updatePlayerFormat).toHaveBeenCalled();
      expect(activity.logActivity).toHaveBeenCalled();
      expect(result.message).toBe(MSG.COMMON.CREATE('player Formats'));
    });

    it('should throw NotFoundException when not found', async () => {
      repo.findOne.mockResolvedValue({
        _id: dummyId,
        playerFormats: [{ _id: 'pf1', formatName: 'Singles' }],
      } as any);
      const dto = { categoryId: dummyId, _id: 'pf2', formatName: 'New' };
      await expect(service.UpdatePlayerFormat(dto as any, userId)).rejects.toThrow(NotFoundException);
    });
  });

  // ---------- DELETE PLAYER FORMAT ----------
  describe('deletePlayerFormat', () => {
    it('should delete player format', async () => {
      repo.findOne.mockResolvedValue({
        _id: dummyId,
        playerFormats: [{ _id: 'pf1', formatName: 'Singles' }],
      } as any);
      repo.updatePlayerFormat.mockResolvedValue({ _id: dummyId } as any);

      const result = await service.deletePlayerFormat('pf1', dummyId, userId);
      expect(repo.updatePlayerFormat).toHaveBeenCalled();
      expect(activity.logActivity).toHaveBeenCalled();
      expect(result.message).toBe(MSG.COMMON.DELETE('player Formats'));
    });

    it('should throw NotFoundException if not found', async () => {
      repo.findOne.mockResolvedValue({
        _id: dummyId,
        playerFormats: [{ _id: 'pf2', formatName: 'Doubles' }],
      } as any);
      await expect(service.deletePlayerFormat('pf1', dummyId, userId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
