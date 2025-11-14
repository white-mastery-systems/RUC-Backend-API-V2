import { Test, TestingModule } from '@nestjs/testing';
import { SportsCategoryController } from '../controller';
import { SportsCategoryService } from '../service';
import { BadRequestException } from '@nestjs/common';
import { MSG } from 'src/common/constants';
import { EventSectionType } from 'src/common/schemas/events-layout.schema';
import {
  CreateSportsCategoryDto,
  UpdateSportsCategoryDto,
  UpdateSportsCategoryStatusDto,
  CreatePlayerFormatDto,
  UpdatePlayerFormatDto,
} from '../dto';

//Mock decorators
jest.mock('src/common/decorators', () => ({
  Auth: () => jest.fn(),
  ApiObjectResponse: () => jest.fn(),
  ApiPaginatedResponse: () => jest.fn(),
}));

describe('SportsCategoryController', () => {
  let controller: SportsCategoryController;
  let service: jest.Mocked<SportsCategoryService>;

  const mockService = {
    create: jest.fn(),
    getAll: jest.fn(),
    getPaginated: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    statusUpdate: jest.fn(),
    delete: jest.fn(),
    createPlayerFormat: jest.fn(),
    UpdatePlayerFormat: jest.fn(),
    deletePlayerFormat: jest.fn(),
  };

  const req = { user: { id: 'user123' } } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SportsCategoryController],
      providers: [{ provide: SportsCategoryService, useValue: mockService }],
    }).compile();

    controller = module.get<SportsCategoryController>(SportsCategoryController);
    service = module.get(SportsCategoryService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create sports category', async () => {
      const dto: CreateSportsCategoryDto = { name: 'Cricket' } as any;
      service.create.mockResolvedValue({ message: MSG.COMMON.CREATE('Sports Category') } as any);
      const result = await controller.create(req, dto);
      expect(service.create).toHaveBeenCalledWith(dto, 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('getAll', () => {
    it('should return all categories', async () => {
      const mockData = [{ id: '1', name: 'Cricket' }];
      service.getAll.mockResolvedValue(mockData as any);
      const result = await controller.getAll(req);
      expect(result).toEqual(mockData);
      expect(service.getAll).toHaveBeenCalled();
    });
  });

  describe('getPaginated', () => {
    it('should return paginated categories', async () => {
      const dto = { limit: 10, skip: 0 } as any;
      const mockPaginated = { list: [{ name: 'Football' }], count: 1 };
      service.getPaginated.mockResolvedValue(mockPaginated as any);
      const result = await controller.getPaginated(req, dto);
      expect(service.getPaginated).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockPaginated);
    });
  });

  describe('findOne', () => {
    it('should return one category', async () => {
      const mockData = { id: '507f1f77bcf86cd799439011', name: 'Tennis' };
      service.findOne.mockResolvedValue(mockData as any);
      const result = await controller.findOne(req, { id: mockData.id });
      expect(result).toEqual(mockData);
      expect(service.findOne).toHaveBeenCalledWith(mockData.id);
    });
  });

  describe('update', () => {
    it('should update sports category', async () => {
      const dto: UpdateSportsCategoryDto = { _id: '507f1f77bcf86cd799439011', name: 'Updated' } as any;
      service.update.mockResolvedValue({ message: MSG.COMMON.UPDATE('Sports Category') } as any);
      const result = await controller.update(req, dto);
      expect(service.update).toHaveBeenCalledWith(dto, 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('statusUpdate', () => {
    it('should update category status', async () => {
      const dto: UpdateSportsCategoryStatusDto = { _id: '507f1f77bcf86cd799439011', isActive: true } as any;
      service.statusUpdate.mockResolvedValue({ message: MSG.COMMON.STATUS_UPDATE('Sports Category') } as any);
      const result = await controller.statusUpdate(req, dto);
      expect(service.statusUpdate).toHaveBeenCalledWith(dto, 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('delete', () => {
    it('should delete category', async () => {
      service.delete.mockResolvedValue({ message: MSG.COMMON.DELETE('Sports Category') } as any);
      const result = await controller.delete(req, { id: '507f1f77bcf86cd799439011' });
      expect(service.delete).toHaveBeenCalledWith('507f1f77bcf86cd799439011', 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('createPlayerFormat', () => {
    it('should create player format', async () => {
      const dto: CreatePlayerFormatDto = { categoryId: '507f1f77bcf86cd799439011', formatName: 'Doubles' } as any;
      service.createPlayerFormat.mockResolvedValue({ message: MSG.COMMON.CREATE('player Formats') } as any);
      const result = await controller.createPlayerFormat(req, dto);
      expect(service.createPlayerFormat).toHaveBeenCalledWith(dto, 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('updatePlayerFormat', () => {
    it('should update player format', async () => {
      const dto: UpdatePlayerFormatDto = {
        categoryId: '507f1f77bcf86cd799439011',
        formatName: 'Singles',
        _id: '507f191e810c19729de860ea',
      } as any;
      service.UpdatePlayerFormat.mockResolvedValue({ message: MSG.COMMON.UPDATE('player Formats') } as any);
      const result = await controller.updatePlayerFormat(req, dto);
      expect(service.UpdatePlayerFormat).toHaveBeenCalledWith(dto, 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('deletePlayerFormat', () => {
    it('should delete player format', async () => {
      service.deletePlayerFormat.mockResolvedValue({ message: MSG.COMMON.DELETE('player Formats') } as any);
      const result = await controller.deletePlayerFormat(req, { id: '507f191e810c19729de860ea', categoryId: '507f1f77bcf86cd799439011' });
      expect(service.deletePlayerFormat).toHaveBeenCalledWith('507f191e810c19729de860ea', '507f1f77bcf86cd799439011', 'user123');
      expect(result).toBeDefined();
    });
  });
});
