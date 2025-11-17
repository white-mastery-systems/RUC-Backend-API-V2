import { Test, TestingModule } from '@nestjs/testing';
import { EventLayoutController } from '../controller/event-layout.controller';
import { EventLayoutService } from '../service/event-layout.service';
import { BadRequestException } from '@nestjs/common';

// IMPORTANT: Update path if your AuthGuard file is different
import { AuthGuard } from 'src/common/guards/auth.guard';

// Mock the Auth decorator
jest.mock('src/common/decorators', () => ({
  Auth: () => jest.fn(),
  ApiObjectResponse: () => jest.fn(),
  ApiPaginatedResponse: () => jest.fn(),
  Permissions: () => jest.fn()
}));

describe('EventLayoutController', () => {
  let controller: EventLayoutController;
  let service: EventLayoutService;

  const mockService = {
    getAll: jest.fn(() => [{ id: 1 }]),
    findOne: jest.fn((id) => ({ id })),
    createLayout: jest.fn(() => ({ message: 'created' })),
    updateLayout: jest.fn(() => ({ message: 'updated' })),
    StatusUpdateLayout: jest.fn(),
    deleteLayout: jest.fn(),
    createSection: jest.fn(),
    updateSection: jest.fn(),
    StatusupdateSection: jest.fn(),
    deleteSection: jest.fn()
  };

  const mockReq: any = { user: { id: '123' } };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventLayoutController],
      providers: [
        { provide: EventLayoutService, useValue: mockService },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<EventLayoutController>(EventLayoutController);
    service = module.get<EventLayoutService>(EventLayoutService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('getAll() should call service', async () => {
    expect(await controller.getAll(mockReq)).toEqual([{ id: 1 }]);
    expect(service.getAll).toHaveBeenCalled();
  });

  it('findOne() should return specific layout', async () => {
    expect(await controller.findOne(mockReq, { id: '10' })).toEqual({ id: '10' });
    expect(service.findOne).toHaveBeenCalledWith('10');
  });

  it('createLayout should call service', async () => {
    const dto = { name: 'Test', slugName: 'test', sportId: 'sp1' };
    expect(await controller.createlayoutout(mockReq, dto)).toEqual({ message: 'created' });
    expect(service.createLayout).toHaveBeenCalled();
  });

  it('updateLayout should call service', async () => {
    const dto = { name: 'Test', slugName: 'test', sportId: 'sp1', _id: 'id1' };
    expect(await controller.updateLayout(mockReq, dto)).toEqual({ message: 'updated' });
    expect(service.updateLayout).toHaveBeenCalled();
  });

  it('createSection: missing data should throw BadRequestException', async () => {
    await expect(
      controller.createSection(mockReq, {}, [])
    ).rejects.toThrow(BadRequestException);
  });

  it('deleteLayout should call service', async () => {
    await controller.delete(mockReq, { id: '22' });
    expect(service.deleteLayout).toHaveBeenCalledWith('22', '123');
  });
});
