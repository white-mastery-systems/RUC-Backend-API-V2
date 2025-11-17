import { Test, TestingModule } from '@nestjs/testing';
import { GalleryController } from '../controller';
import { GalleryService } from '../service';
import { GalleryResponseDto, ListRequestDto } from '../dto';
import { IsMongoIdDto } from 'src/common/dtos';

describe('GalleryController', () => {
  let controller: GalleryController;
  let service: GalleryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GalleryController],
      providers: [
        {
          provide: GalleryService,
          useValue: {
            getPaginated: jest.fn(),
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<GalleryController>(GalleryController);
    service = module.get<GalleryService>(GalleryService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
    expect(service).toBeDefined();
  });

  describe('getPaginated', () => {
    it('should call service.getPaginated and return paginated result', async () => {
      const dto: ListRequestDto = { page: 1, limit: 10, search: '' } as any;
      const expectedResult = {
        status: true,
        message: 'Fetched paginated Gallery successfully',
        data: [
          {
            _id: '6718f2d56f3a7b1e78d6a912',
            title: 'Football Tournament 2025',
            description: 'Highlights from the 2025 football tournament.',
            galleryType: 'sports',
            coverImage: 'https://example.com/cover.jpg',
            imageUrls: [{ imageUrl: 'https://example.com/gallery/image1.jpg' }],
            videos: [{ videoUrl: 'https://example.com/video.mp4', videoSource: 'file' }],
            isActive: true,
            createdAt: new Date('2025-10-23T10:15:30.000Z'),
            updatedAt: new Date('2025-10-23T11:45:10.000Z'),
          } as GalleryResponseDto,
        ],
        total: 1,
      };

      jest.spyOn(service, 'getPaginated').mockResolvedValue(expectedResult as any);

      const result = await controller.getPaginated({} as any, dto);

      expect(service.getPaginated).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with id and return item', async () => {
      const idDto: IsMongoIdDto = { id: '65b123abc456def789012345' };
      const expectedItem = {
        status: true,
        message: 'Fetched Gallery successfully',
        data: {
          _id: idDto.id,
          title: 'Cricket Event 2025',
          description: 'National level cricket tournament',
          galleryType: 'events',
          coverImage: 'https://example.com/cover.jpg',
          imageUrls: [{ imageUrl: 'https://example.com/gallery/img1.jpg' }],
          videos: [{ videoUrl: 'https://example.com/video.mp4', videoSource: 'file' }],
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as GalleryResponseDto,
      };

      jest.spyOn(service, 'findOne').mockResolvedValue(expectedItem as any);

      const result = await controller.findOne({} as any, idDto);

      expect(service.findOne).toHaveBeenCalledWith(idDto.id);
      expect(result).toEqual(expectedItem);
    });
  });
});
