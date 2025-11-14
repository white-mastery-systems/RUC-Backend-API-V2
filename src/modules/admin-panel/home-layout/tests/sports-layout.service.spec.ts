import { Test, TestingModule } from '@nestjs/testing';
import { SportsLayoutService } from '../service';
import { SportsLayoutRepository } from '../repository';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { FileUploadService } from 'src/services';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { CreateLayoutRequestDto } from '../dto/request/create-layout.request.dto';
import { UpdateLayoutRequestDto } from '../dto';

describe('SportsLayoutService', () => {
  let service: SportsLayoutService;
  let repo: jest.Mocked<SportsLayoutRepository>;

  // repository mock - include the real method names used by the service
  const mockRepo = {
    getAll: jest.fn(),
    findOneById: jest.fn(),
    findOneBySlug: jest.fn(),
    findSport: jest.fn(),
    createOrUpdate: jest.fn(),
    statusUpdate: jest.fn(),
    delete: jest.fn(), // repository.delete(...) per your repo implementation
    updateSectionList: jest.fn(),
    getPaginated: jest.fn(),
  } as unknown as jest.Mocked<SportsLayoutRepository>;

  // activity log service mock - service calls logActivity(...)
  const mockActivityLogService = {
    logActivity: jest.fn(),
  } as unknown as jest.Mocked<ActivityLogService>;

  // file upload mock - service references saveFilesLocally / saveVideosLocally / deleteFile
  const mockFileUploadService = {
    saveFilesLocally: jest.fn(),
    saveVideosLocally: jest.fn(),
    deleteFile: jest.fn(),
  } as unknown as jest.Mocked<FileUploadService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SportsLayoutService,
        { provide: SportsLayoutRepository, useValue: mockRepo },
        { provide: ActivityLogService, useValue: mockActivityLogService },
        { provide: FileUploadService, useValue: mockFileUploadService },
      ],
    }).compile();

    service = module.get<SportsLayoutService>(SportsLayoutService);
    repo = module.get(SportsLayoutRepository);
  });

  afterEach(() => jest.clearAllMocks());

  describe('getAll', () => {
    it('should return all layouts wrapped in ArrayResponseDto', async () => {
      const mockLayouts = [{ _id: '1', name: 'Cricket' }] as any;
      repo.getAll.mockResolvedValue(mockLayouts);

      const result = await service.getAll();

      // service returns ArrayResponseDto -> { message, data }
      expect(result).toBeDefined();
      expect(result.data).toEqual(mockLayouts);
      expect(result.message).toBeDefined();
      expect(repo.getAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOne', () => {
    it('should return a layout by id wrapped in ObjectResponseDto', async () => {
      const mockLayout = { _id: '1', name: 'Football' } as any;
      repo.findOneById.mockResolvedValue(mockLayout);

      const result = await service.findOne('1');

      // service returns ObjectResponseDto -> { message, data }
      expect(result).toBeDefined();
      expect(result.data).toEqual(mockLayout);
      expect(result.message).toBeDefined();
      expect(repo.findOneById).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException when layout not found', async () => {
      repo.findOneById.mockResolvedValue(null);
      await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('createLayout', () => {
    it('should throw NotFoundException if sport not found', async () => {
      repo.findSport.mockResolvedValue(null);
      const dto = { name: 'Layout', sportId: '1', slugName: 'slug' } as CreateLayoutRequestDto;
      await expect(service.createLayout(dto, 'userId')).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if layout slug exists', async () => {
      repo.findSport.mockResolvedValue({ _id: 'sport1' } as any);
      repo.findOneBySlug.mockResolvedValue({ _id: 'layout1' } as any);
      const dto = { name: 'Layout', sportId: '1', slugName: 'slug' } as CreateLayoutRequestDto;
      await expect(service.createLayout(dto, 'userId')).rejects.toThrow(ConflictException);
    });

    it('should create a layout and return success message', async () => {
      repo.findSport.mockResolvedValue({ _id: 'sport1' } as any);
      repo.findOneBySlug.mockResolvedValue(null);
      repo.createOrUpdate.mockResolvedValue({ _id: 'layout1', name: 'Layout' } as any);
      // activity log should be callable
      mockActivityLogService.logActivity.mockResolvedValue(undefined);

      const dto = { name: 'Layout', sportId: '1', slugName: 'slug' } as CreateLayoutRequestDto;
      const result = await service.createLayout(dto, 'user123');

      // createLayout returns { message: '...' }
      expect(result).toBeDefined();
      expect(result.message).toBeDefined();
      expect(repo.findSport).toHaveBeenCalledWith('1');
      expect(repo.findOneBySlug).toHaveBeenCalledWith('1', 'slug');
      expect(repo.createOrUpdate).toHaveBeenCalledWith(dto);
      expect(mockActivityLogService.logActivity).toHaveBeenCalled();
    });
  });

  describe('updateLayout', () => {
    it('should update layout and return success message', async () => {
      const dto = { name: 'Updated Layout', sportId: '1', slugName: 'slug', _id: 'layout1' } as UpdateLayoutRequestDto;
      repo.findSport.mockResolvedValue({ _id: 'sport1' } as any);
      repo.findOneBySlug.mockResolvedValue(null);
      repo.createOrUpdate.mockResolvedValue({ _id: 'layout1', name: 'Updated Layout' } as any);
      mockActivityLogService.logActivity.mockResolvedValue(undefined);

      const result = await service.updateLayout(dto, 'user123');

      expect(result).toBeDefined();
      expect(result.message).toBeDefined();
      expect(repo.findSport).toHaveBeenCalledWith('1');
      expect(repo.findOneBySlug).toHaveBeenCalledWith('1', 'slug', 'layout1');
      expect(repo.createOrUpdate).toHaveBeenCalledWith(dto);
      expect(mockActivityLogService.logActivity).toHaveBeenCalled();
    });
  });

  describe('StatusUpdateLayout', () => {
    it('should toggle layout active status and log activity', async () => {
      const layout = { _id: 'l1', isActive: true } as any;
      repo.findOneById.mockResolvedValue(layout);
      repo.statusUpdate.mockResolvedValue({ ...layout, isActive: false } as any);
      mockActivityLogService.logActivity.mockResolvedValue(undefined);

      const result = await service.StatusUpdateLayout('l1', 'user123');

      expect(result).toBeDefined();
      expect(result.message).toBeDefined();
      expect(repo.findOneById).toHaveBeenCalledWith('l1');
      expect(repo.statusUpdate).toHaveBeenCalledWith('l1', false);
      expect(mockActivityLogService.logActivity).toHaveBeenCalled();
    });

    it('should throw if layout not found', async () => {
      repo.findOneById.mockResolvedValue(null);
      await expect(service.StatusUpdateLayout('missing', 'u')).rejects.toThrow();
    });
  });

  describe('deleteLayout', () => {
    it('should delete layout and log activity', async () => {
      // repo.delete(...) returns boolean true in your repo implementation
      repo.delete.mockResolvedValue(true as any);
      mockActivityLogService.logActivity.mockResolvedValue(undefined);

      const result = await service.deleteLayout('l1', 'user123');

      expect(result).toBeDefined();
      expect(result.message).toBeDefined();
      expect(repo.delete).toHaveBeenCalledWith('l1');
      expect(mockActivityLogService.logActivity).toHaveBeenCalled();
    });

    it('should throw when delete fails', async () => {
      repo.delete.mockResolvedValue(false as any);
      await expect(service.deleteLayout('l1', 'user123')).rejects.toThrow();
    });
  });
});
