import { Test, TestingModule } from '@nestjs/testing';
import { EventLayoutService } from '../service/event-layout.service';
import { EventLayoutRepository } from '../repository/event-layout.repository';
import { FileUploadService } from 'src/services/file-upload.service';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { ConflictException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { MSG, ACTIVITY } from 'src/common/constants';
import { Types } from 'mongoose';

describe('EventLayoutService', () => {
  let service: EventLayoutService;
  let repo: jest.Mocked<EventLayoutRepository>;
  let fileService: jest.Mocked<FileUploadService>;
  let activityService: jest.Mocked<ActivityLogService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventLayoutService,
        {
          provide: EventLayoutRepository,
          useValue: {
            findSport: jest.fn(),
            findOneBySlug: jest.fn(),
            createOrUpdate: jest.fn(),
            findOneById: jest.fn(),
            delete: jest.fn(),
            statusUpdate: jest.fn(),
            getAll: jest.fn(),
          },
        },
        { provide: FileUploadService, useValue: { saveFilesLocally: jest.fn() } },
        { provide: ActivityLogService, useValue: { logActivity: jest.fn() } },
      ],
    }).compile();

    service = module.get(EventLayoutService);
    repo = module.get(EventLayoutRepository) as jest.Mocked<EventLayoutRepository>;
    fileService = module.get(FileUploadService) as jest.Mocked<FileUploadService>;
    activityService = module.get(ActivityLogService) as jest.Mocked<ActivityLogService>;
  });

  afterEach(() => jest.clearAllMocks());

  describe('createLayout', () => {
    const dto = { sportId: '1', slugName: 'slug' } as any;

    it('should throw NotFoundException if sport not found', async () => {
      repo.findSport.mockResolvedValue(null);
      await expect(service.createLayout(dto, 'uid')).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if layout exists', async () => {
      repo.findSport.mockResolvedValue({ id: 1 } as any);
      repo.findOneBySlug.mockResolvedValue({ id: 1 } as any);
      await expect(service.createLayout(dto, 'uid')).rejects.toThrow(ConflictException);
    });

    it('should create layout and log activity', async () => {
      repo.findSport.mockResolvedValue({ id: 1 } as any);
      repo.findOneBySlug.mockResolvedValue(null);
      repo.createOrUpdate.mockResolvedValue({ id: 2 } as any);
      const result = await service.createLayout(dto, 'uid');
      expect(result).toEqual({ message: MSG.COMMON.CREATE('Event Layout') });
      expect(activityService.logActivity).toHaveBeenCalledWith(
        'uid',
        ACTIVITY.EVENT_LAYOUT.CREATE.action,
        ACTIVITY.EVENT_LAYOUT.CREATE.description
      );
    });
  });

  describe('updateLayout', () => {
    const dto = { sportId: '1', slugName: 'slug', _id: '123' } as any;

    it('should throw NotFoundException if sport not found', async () => {
      repo.findSport.mockResolvedValue(null);
      await expect(service.updateLayout(dto, 'uid')).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if duplicate found', async () => {
      repo.findSport.mockResolvedValue({ id: 1 } as any);
      repo.findOneBySlug.mockResolvedValue({ id: 2 } as any);
      await expect(service.updateLayout(dto, 'uid')).rejects.toThrow(ConflictException);
    });

    it('should update layout successfully', async () => {
      repo.findSport.mockResolvedValue({ id: 1 } as any);
      repo.findOneBySlug.mockResolvedValue(null);
      repo.createOrUpdate.mockResolvedValue({ id: 2 } as any);
      const result = await service.updateLayout(dto, 'uid');
      expect(result).toEqual({ message: MSG.COMMON.UPDATE('Event Layout') });
    });
  });

  describe('deleteLayout', () => {
    it('should delete layout successfully', async () => {
      repo.delete.mockResolvedValue(true);
      const result = await service.deleteLayout('507f1f77bcf86cd799439011', 'uid');
      expect(result).toEqual({ message: MSG.COMMON.DELETE('Event Layout') });
      expect(activityService.logActivity).toHaveBeenCalled();
    });

    it('should throw ConflictException if delete fails', async () => {
      repo.delete.mockResolvedValue(false);
     await expect(service.deleteLayout('507f1f77bcf86cd799439011', 'uid')).rejects.toThrow(ConflictException);
    });
  });

  describe('getAll', () => {
    it('should return list of event layouts', async () => {
      repo.getAll.mockResolvedValue([{ id: 1 }] as any);
      const res = await service.getAll();
      expect(res.data.length).toBe(1);
    });
  });
});
