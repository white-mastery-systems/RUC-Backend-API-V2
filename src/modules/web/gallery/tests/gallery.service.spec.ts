import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { GalleryService } from '../service';
import { GalleryRepository } from '../repository/gallery.repository';
import { PaginatedResponseDto, ObjectResponseDto } from 'src/common/dtos';
import { GalleryResponseDto, GalleryType, ListRequestDto } from '../dto';
import { MSG } from 'src/common/constants';
import { getPaginationMetadata } from 'src/utils';

jest.mock('src/utils', () => ({
  getPaginationMetadata: jest.fn(() => ({
    totalRecords: 1,
    recordCount: 1,
    recordsPerPage: 10,
    totalPages: 1,
    currentPage: 1,
  })),
}));

describe('GalleryService', () => {
  let service: GalleryService;
  let repository: GalleryRepository;

  const mockGallery = {
    _id: '6718f2d56f3a7b1e78d6a912',
    title: 'Football Tournament 2025',
    description: 'Highlights from the 2025 football tournament.',
    galleryType: 'sports',
    coverImage: 'https://example.com/cover.jpg',
    imageUrls: [],
    videos: [],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPaginatedResponse = {
    count: 1,
    list: [mockGallery],
  };

  const mockRepository = {
    getPaginated: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GalleryService,
        { provide: GalleryRepository, useValue: mockRepository },
      ],
    }).compile();

    service = module.get<GalleryService>(GalleryService);
    repository = module.get<GalleryRepository>(GalleryRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ===========================
  // TEST: getPaginated()
  // ===========================
  describe('getPaginated', () => {
    const listRequestDto: ListRequestDto = { skip: 0, limit: 10, search: '', galleryType: GalleryType.SPORTS };

    it('should return paginated gallery data', async () => {
      mockRepository.getPaginated.mockResolvedValue(mockPaginatedResponse);

      const result = await service.getPaginated(listRequestDto);

      expect(result).toBeInstanceOf(PaginatedResponseDto);
      expect(result.data.list[0]).toBeInstanceOf(GalleryResponseDto);
      expect(result.data.list[0].title).toBe('Football Tournament 2025');
      expect(getPaginationMetadata).toHaveBeenCalledWith(1, 0, 10);
    });

    it('should throw NotFoundException if no data found', async () => {
      mockRepository.getPaginated.mockResolvedValue(null);

      await expect(service.getPaginated(listRequestDto)).rejects.toThrow(
        new NotFoundException(MSG.ERROR.NOT_FOUND('Sports')),
      );
    });

    it('should throw HttpException for repository errors', async () => {
      mockRepository.getPaginated.mockRejectedValue({
        message: 'DB Error',
        status: 500,
      });

      await expect(service.getPaginated(listRequestDto)).rejects.toThrow(HttpException);
    });
  });

  // ===========================
  // TEST: findOne()
  // ===========================
  describe('findOne', () => {
    it('should return one gallery item', async () => {
      mockRepository.findOne.mockResolvedValue(mockGallery);

      const result = await service.findOne('6718f2d56f3a7b1e78d6a912');

      expect(result).toBeInstanceOf(ObjectResponseDto);
      expect(result.data.title).toBe('Football Tournament 2025');
    });

    it('should throw ConflictException if gallery not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(
        new ConflictException(MSG.ERROR.CONFLICT('Gallery')),
      );
    });

    it('should throw InternalServerErrorException for repository error', async () => {
      mockRepository.findOne.mockRejectedValue(new Error('DB Error'));

      await expect(service.findOne('some-id')).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });
});
