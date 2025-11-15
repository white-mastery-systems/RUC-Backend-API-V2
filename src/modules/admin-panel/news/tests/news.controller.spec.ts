import { Test, TestingModule } from '@nestjs/testing';
import { NewsController } from '../controller/news.controller';
import { NewsService } from '../service/news.service';
import { APP_GUARD } from '@nestjs/core';
import { BadRequestException } from '@nestjs/common';

// Mock the Auth decorator
jest.mock('src/common/decorators', () => ({
  Auth: () => jest.fn(),
  ApiObjectResponse: () => jest.fn(),
  ApiPaginatedResponse: () => jest.fn(),
  Permissions: () => jest.fn()
}));

describe('NewsController', () => {
  let controller: NewsController;
  let service: NewsService;

  const mockService = {
    create: jest.fn(),
    update: jest.fn(),
    getAll: jest.fn(),
    getPaginated: jest.fn(),
    findOne: jest.fn(),
    statusUpdate: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NewsController],
      providers: [
        { provide: NewsService, useValue: mockService },

        // 🚀 FIX: Disable all guards globally
        {
          provide: APP_GUARD,
          useValue: { canActivate: () => true },
        },
      ],
    }).compile();

    controller = module.get<NewsController>(NewsController);
    service = module.get<NewsService>(NewsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // ---------------------------------------------------------
  // CREATE
  // ---------------------------------------------------------
  it('create: should call service.create()', async () => {
    const dto = { name: 'Test News' };
    const formData = { data: JSON.stringify(dto) };

    mockService.create.mockResolvedValue({ message: 'created' });

    const result = await controller.create(
      { user: { id: 'u1' } } as any,
      formData,
      [],
    );

    expect(service.create).toHaveBeenCalled();
    expect(result).toEqual({ message: 'created' });
  });

  it('create: should reject invalid mime type', async () => {
    const formData = { data: JSON.stringify({ name: 'Test' }) };

    const files = [
      { mimetype: 'application/pdf' } as Express.Multer.File,
    ];

    await expect(
      controller.create({ user: { id: 'u1' } } as any, formData, files),
    ).rejects.toThrow(BadRequestException);
  });

  // ---------------------------------------------------------
  // UPDATE
  // ---------------------------------------------------------
  it('update: should call service.update()', async () => {
    const dto = { _id: '123456789012345678901234', name: 'Updated' };
    const formData = { data: JSON.stringify(dto) };

    mockService.update.mockResolvedValue({ message: 'updated' });

    const result = await controller.update(
      { user: { id: 'u1' } } as any,
      formData,
      [],
    );

    expect(service.update).toHaveBeenCalled();
    expect(result).toEqual({ message: 'updated' });
  });

  // ---------------------------------------------------------
  // GET ALL
  // ---------------------------------------------------------
  it('getAll: should call service.getAll()', async () => {
    mockService.getAll.mockResolvedValue({ list: [] });

    const result = await controller.getAll();

    expect(service.getAll).toHaveBeenCalled();
    expect(result).toEqual({ list: [] });
  });

  // ---------------------------------------------------------
  // PAGINATED LIST
  // ---------------------------------------------------------
  it('getPaginated: should call service.getPaginated()', async () => {
    mockService.getPaginated.mockResolvedValue({ list: [], count: 0 });

    const query = {
      search: '',
      listType: 'events',
      skip: 0,
      limit: 10,
      sort: 'createdAt:desc',
    };

    const result = await controller.getPaginated(query as any, {
      user: { id: 'u1' },
    } as any);

    expect(service.getPaginated).toHaveBeenCalled();
    expect(result).toEqual({ list: [], count: 0 });
  });

  // ---------------------------------------------------------
  // FIND ONE
  // ---------------------------------------------------------
  it('findOne: should call service.findOne()', async () => {
    mockService.findOne.mockResolvedValue({ name: 'News 1' });

    const result = await controller.findOne({
      id: '507f1f77bcf86cd799439011',
    } as any);

    expect(service.findOne).toHaveBeenCalled();
    expect(result).toEqual({ name: 'News 1' });
  });

  // ---------------------------------------------------------
  // STATUS UPDATE
  // ---------------------------------------------------------
  it('statusUpdate: should call service.statusUpdate()', async () => {
    mockService.statusUpdate.mockResolvedValue({ message: 'status updated' });

    const result = await controller.statusUpdateLayout(
      { user: { id: 'u1' } } as any,
      { id: '507f1f77bcf86cd799439011' } as any,
    );

    expect(service.statusUpdate).toHaveBeenCalled();
    expect(result).toEqual({ message: 'status updated' });
  });

  // ---------------------------------------------------------
  // DELETE
  // ---------------------------------------------------------
  it('delete: should call service.delete()', async () => {
    mockService.delete.mockResolvedValue({ message: 'deleted' });

    const result = await controller.delete(
      { user: { id: 'u1' } } as any,
      { id: '507f1f77bcf86cd799439011' } as any,
    );

    expect(service.delete).toHaveBeenCalled();
    expect(result).toEqual({ message: 'deleted' });
  });
});
