import { Test, TestingModule } from '@nestjs/testing';
import { GalleryController } from '../controller/gallery.controller';
import { GalleryService } from '../service';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ListRequestDto } from 'src/common/dtos';
import { validate } from 'class-validator';

// Mock the Auth decorator
jest.mock('src/common/decorators', () => ({
  Auth: () => jest.fn(),
  ApiObjectResponse: () => jest.fn(),
  ApiPaginatedResponse: () => jest.fn(),
  Permissions: () => jest.fn()
}));



// Mock class-validator validate globally
jest.mock('class-validator', () => ({
  ...jest.requireActual('class-validator'),
  validate: jest.fn(),
}));

describe('GalleryController', () => {
  let controller: GalleryController;
  let service: GalleryService;

  const mockGalleryService = {
    getAll: jest.fn(),
    getPaginated: jest.fn(),
    findOne: jest.fn(),
    createGallery: jest.fn(),
    updateGallery: jest.fn(),
    statusGallery: jest.fn(),
    deleteGallery: jest.fn(),
  };

  const mockRequest = { user: { id: 'user123' } };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GalleryController],
      providers: [{ provide: GalleryService, useValue: mockGalleryService }],
    }).compile();

    controller = module.get<GalleryController>(GalleryController);
    service = module.get<GalleryService>(GalleryService);
    (validate as jest.Mock).mockResolvedValue([]); // no validation errors
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAll', () => {
    it('should return all galleries', async () => {
      const result = { message: 'Fetched all galleries', data: [] };
      mockGalleryService.getAll.mockResolvedValue(result);

      const response = await controller.getAll(mockRequest as any);
      expect(response).toBe(result);
      expect(service.getAll).toHaveBeenCalled();
    });
  });

  describe('getPaginated', () => {
    it('should return paginated galleries', async () => {
      const dto = new ListRequestDto();
      const result = { message: 'Paginated', data: [], meta: {} };
      mockGalleryService.getPaginated.mockResolvedValue(result);

      const response = await controller.getPaginated(mockRequest as any, dto);
      expect(response).toBe(result);
      expect(service.getPaginated).toHaveBeenCalledWith(dto);
    });
  });

  describe('findOne', () => {
    it('should return one gallery', async () => {
      const result = { message: 'One gallery' };
      mockGalleryService.findOne.mockResolvedValue(result);

      const response = await controller.findOne(mockRequest as any, { id: '123' });
      expect(response).toBe(result);
      expect(service.findOne).toHaveBeenCalledWith('123');
    });
  });

  describe('create', () => {
    const validFormData = {
      data: JSON.stringify({
        title: 'New Gallery',
        galleryType: 'sports',
        coverImage: 'http://example.com/image.jpg',
      }),
      imageFileNames: JSON.stringify([]),
      videoFileNames: JSON.stringify([]),
    };
    const files = { imageFiles: [], videoFiles: [], coverImageFiles: [] };

    it('should create a gallery successfully', async () => {
      const result = { message: 'Created successfully' };
      mockGalleryService.createGallery.mockResolvedValue(result);

      const response = await controller.create(mockRequest as any, validFormData, files);
      expect(response).toBe(result);
      expect(service.createGallery).toHaveBeenCalled();
    });

    it('should throw BadRequestException for invalid data', async () => {
      const formData = { data: null };
      await expect(controller.create(mockRequest as any, formData, files)).rejects.toThrow(BadRequestException);
    });

    it('should throw InternalServerErrorException if service fails', async () => {
      mockGalleryService.createGallery.mockRejectedValue(new Error('DB error'));

      const response = controller.create(mockRequest as any, validFormData, files);
      await expect(response).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('updateSection', () => {
    const validFormData = {
      data: JSON.stringify({
        title: 'Updated Gallery',
        galleryType: 'events',
        coverImage: 'http://example.com/cover.jpg',
      }),
      imageFileNames: JSON.stringify([]),
      videoFileNames: JSON.stringify([]),
    };
    const files = { imageFiles: [], videoFiles: [], coverImageFiles: [] };

    it('should update a gallery successfully', async () => {
      const result = { message: 'Updated successfully' };
      mockGalleryService.updateGallery.mockResolvedValue(result);

      const response = await controller.updateSection(mockRequest as any, validFormData, files);
      expect(response).toBe(result);
      expect(service.updateGallery).toHaveBeenCalled();
    });
  });

  describe('statusUpdateLayout', () => {
    it('should update gallery status', async () => {
      const result = { message: 'Status updated' };
      mockGalleryService.statusGallery.mockResolvedValue(result);

      const response = await controller.statusUpdateLayout(mockRequest as any, { id: '1' });
      expect(response).toBe(result);
      expect(service.statusGallery).toHaveBeenCalledWith('1', 'user123');
    });
  });

  describe('delete', () => {
    it('should delete a gallery', async () => {
      const result = { message: 'Deleted successfully' };
      mockGalleryService.deleteGallery.mockResolvedValue(result);

      const response = await controller.delete(mockRequest as any, { id: '1' });
      expect(response).toBe(result);
      expect(service.deleteGallery).toHaveBeenCalledWith('1', 'user123');
    });
  });
});
