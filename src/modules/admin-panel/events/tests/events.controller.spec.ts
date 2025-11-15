import { Test, TestingModule } from '@nestjs/testing';
import { EventsController } from '../controller/events.controller';
import { BadRequestException } from '@nestjs/common';

// IMPORTANT: update paths if different in your project
import { AuthGuard } from 'src/common/guards/auth.guard';
import { PermissionsGuard } from 'src/common/guards/pemission.guard';
import { EventsService } from '../service';

describe('EventsController', () => {
  let controller: EventsController;
  let service: EventsService;

  const mockService = {
    create: jest.fn(),
    update: jest.fn(),
    getAll: jest.fn(),
    getPaginated: jest.fn(),
    findOne: jest.fn(),
    statusUpdate: jest.fn(),
    delete: jest.fn(),
  };

  const mockReq: any = { user: { id: 'user123' } };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [
        { provide: EventsService, useValue: mockService },
      ],
    })
      // Mock AuthGuard
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })

      // Mock PermissionsGuard (Fix for CacheService dependency)
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })

      .compile();

    controller = module.get<EventsController>(EventsController);
    service = module.get<EventsService>(EventsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // ------------------------------------------------------------
  // CREATE
  // ------------------------------------------------------------
  it('create: should reject invalid image mime type', async () => {
    const files = [{ mimetype: 'video/mp4' }];

    await expect(
      controller.create(mockReq, { data: '{}' }, files as any)
    ).rejects.toThrow(BadRequestException);
  });

  it('create: should call service.create()', async () => {
    const dto = { name: 'Test Event' };
    mockService.create.mockResolvedValue({ message: 'Event Created' });

    const result = await controller.create(
      mockReq,
      { data: JSON.stringify(dto) },
      [],
    );

    expect(service.create).toHaveBeenCalled();
    expect(result).toEqual({ message: 'Event Created' });
  });

  // ------------------------------------------------------------
  // UPDATE
  // ------------------------------------------------------------
  it('update: should reject invalid image mime type', async () => {
    const files = [{ mimetype: 'text/plain' }];

    await expect(
      controller.update(mockReq, { data: '{}' }, files as any)
    ).rejects.toThrow(BadRequestException);
  });

  it('update: should call service.update()', async () => {
    const dto = { name: 'Event', _id: 'abc123' };
    mockService.update.mockResolvedValue({ message: 'Event Updated' });

    const result = await controller.update(
      mockReq,
      { data: JSON.stringify(dto) },
      [],
    );

    expect(service.update).toHaveBeenCalled();
    expect(result).toEqual({ message: 'Event Updated' });
  });

  // ------------------------------------------------------------
  // GET ALL
  // ------------------------------------------------------------
  it('getAll: should return list', async () => {
    mockService.getAll.mockResolvedValue([{ id: 1 }]);
    expect(await controller.getAll()).toEqual([{ id: 1 }]);
  });

  // ------------------------------------------------------------
  // PAGINATION
  // ------------------------------------------------------------
  it('getPaginated: should call service.getPaginated()', async () => {
    const dto = { skip: 0, limit: 10 };
    mockService.getPaginated.mockResolvedValue({ list: [], count: 0 });

    await controller.getPaginated(dto as any, mockReq);

    expect(service.getPaginated).toHaveBeenCalled();
  });

  // ------------------------------------------------------------
  // FIND ONE
  // ------------------------------------------------------------
 it('findOne: should call service.findOne()', async () => {
  const validId = '507f1f77bcf86cd799439011';

  mockService.findOne.mockResolvedValue({ id: validId });

  const result = await controller.findOne({ id: validId });

  expect(result).toEqual({ id: validId });
  expect(service.findOne).toHaveBeenCalled();
});

  // ------------------------------------------------------------
  // STATUS UPDATE
  // ------------------------------------------------------------
  it('statusUpdate: should call service.statusUpdate()', async () => {
    mockService.statusUpdate.mockResolvedValue({ message: 'Status Updated' });

    const res = await controller.statusUpdateLayout(mockReq, { id: '1' });

    expect(res).toEqual({ message: 'Status Updated' });
    expect(service.statusUpdate).toHaveBeenCalledWith('1', 'user123');
  });

  // ------------------------------------------------------------
  // DELETE
  // ------------------------------------------------------------
  it('delete: should call service.delete()', async () => {
    mockService.delete.mockResolvedValue({ message: 'Deleted' });

    await controller.delete(mockReq, { id: '10' });

    expect(service.delete).toHaveBeenCalledWith('10', 'user123');
  });
});
