import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
  HttpException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { GalleryService } from '../service';
import { GalleryRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { MSG } from 'src/common/constants';
import { getPaginationMetadata } from 'src/utils';
import { GalleryResponseDto } from '../dto';

// Mock utility
jest.mock('src/utils', () => ({
  getPaginationMetadata: jest.fn(() => ({
    totalRecords: 1,
    recordCount: 1,
    totalPages: 1,
    currentPage: 1,
  })),
}));

describe('GalleryService', () => {
  let service: GalleryService;
  let repo: jest.Mocked<GalleryRepository>;
  let fileService: jest.Mocked<FileUploadService>;
  let activityService: jest.Mocked<ActivityLogService>;

  const mockGallery = { _id: '1', title: 'test', isActive: true };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GalleryService,
        {
          provide: GalleryRepository,
          useValue: {
            getAll: jest.fn(),
            getPaginated: jest.fn(),
            findOneByTitle: jest.fn(),
            createOrUpdate: jest.fn(),
            findOne: jest.fn(),
            statusUpdate: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: FileUploadService,
          useValue: {
            saveFilesLocally: jest.fn(),
            saveVideosLocally: jest.fn(),
          },
        },
        {
          provide: ActivityLogService,
          useValue: { logActivity: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(GalleryService);
    repo = module.get(GalleryRepository) as jest.Mocked<GalleryRepository>;
    fileService = module.get(FileUploadService) as jest.Mocked<FileUploadService>;
    activityService = module.get(ActivityLogService) as jest.Mocked<ActivityLogService>;
  });

  afterEach(() => jest.clearAllMocks());

  // ---------------------------
  // ✅ getAll
  // ---------------------------
  it('should return all galleries', async () => {
    repo.getAll.mockResolvedValue([mockGallery] as any);
    const result = await service.getAll();
    expect(result.message).toBe(MSG.COMMON.FETCH_ONE('Gallery'));
  });

  it('should throw NotFoundException if none found', async () => {
    repo.getAll.mockResolvedValue(null as any);
    await expect(service.getAll()).rejects.toThrow(NotFoundException);
  });

  // ---------------------------
  // ✅ getPaginated
  // ---------------------------
  it('should return paginated gallery list', async () => {
    repo.getPaginated.mockResolvedValue({ count: 1, list: [mockGallery] } as any);
    const result = await service.getPaginated({ skip: 0, limit: 10 } as any);
    expect(result.message).toBe(MSG.COMMON.FETCH_ALL('Gallery'));
    expect(getPaginationMetadata).toHaveBeenCalled();
  });

  // ---------------------------
  // ✅ createGallery
  // ---------------------------
  it('should create a new gallery', async () => {
    repo.findOneByTitle.mockResolvedValue(null);
    repo.createOrUpdate.mockResolvedValue(mockGallery as any);
    const result = await service.createGallery(
      { title: 'New', galleryType: 'image', imageUrls: [], videos: [] },
      [],
      [],
      [],
      [],
      [],
      'admin1',
    );
    expect(result.message).toBe(MSG.COMMON.CREATE('Gallery'));
    expect(activityService.logActivity).toHaveBeenCalled();
  });

  it('should throw ConflictException if title exists', async () => {
    repo.findOneByTitle.mockResolvedValue(mockGallery as any);
    await expect(
      service.createGallery({ title: 'exists', galleryType: 'img' }, [], [], [], [], [], '1'),
    ).rejects.toThrow(ConflictException);
  });

  // ---------------------------
  // ✅ updateGallery
  // ---------------------------
  it('should update gallery successfully', async () => {
    repo.findOne.mockResolvedValue(mockGallery as any);
    repo.findOneByTitle.mockResolvedValue(null);
    repo.createOrUpdate.mockResolvedValue(mockGallery as any);

    const result = await service.updateGallery(
      { _id: '1', title: 'Updated', galleryType: 'image', imageUrls: [], videos: [] },
      [],
      [],
      [],
      [],
      [],
      'admin1',
    );
    expect(result.message).toBe(MSG.COMMON.UPDATE('Gallery'));
  });

  it('should throw NotFoundException if gallery not found', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(
      service.updateGallery({ _id: '2', title: 'none', galleryType: 'image' }, [], [], [], [], [], '1'),
    ).rejects.toThrow(NotFoundException);
  });

  // ---------------------------
  // ✅ findOne
  // ---------------------------
  it('should return a single gallery', async () => {
    repo.findOne.mockResolvedValue(mockGallery as any);
    const result = await service.findOne('1');
    expect(result.data).toBeInstanceOf(GalleryResponseDto);
  });

  it('should throw ConflictException if gallery missing', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.findOne('1')).rejects.toThrow(ConflictException);
  });

  // ---------------------------
  // ✅ statusGallery
  // ---------------------------
  it('should update gallery status', async () => {
    repo.findOne.mockResolvedValue(mockGallery as any);
    repo.statusUpdate.mockResolvedValue(mockGallery as any);
    const result = await service.statusGallery('1', 'admin');
    expect(result.message).toBe(MSG.COMMON.STATUS_UPDATE('Gallery Status'));
  });

  it('should throw ConflictException if gallery not found', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.statusGallery('1', 'admin')).rejects.toThrow(ConflictException);
  });

  // ---------------------------
  // ✅ deleteGallery
  // ---------------------------
  it('should delete a gallery', async () => {
    repo.delete.mockResolvedValue(true);
    const result = await service.deleteGallery('1', 'admin');
    expect(result.message).toBe(MSG.COMMON.DELETE('Gallery'));
  });

  it('should throw ConflictException if delete fails', async () => {
    repo.delete.mockResolvedValue(false);
    await expect(service.deleteGallery('1', 'admin')).rejects.toThrow(ConflictException);
  });
});
