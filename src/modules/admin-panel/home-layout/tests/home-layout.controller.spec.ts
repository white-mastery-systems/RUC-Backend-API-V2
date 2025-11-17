import { Test, TestingModule } from '@nestjs/testing';
import { HomeLayoutController } from '../controller/home-layout.controller';
import { HomeLayoutService } from '../service/home-layout.service';

import { BadRequestException } from '@nestjs/common';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { PermissionsGuard } from 'src/common/guards/pemission.guard';

describe('HomeLayoutController', () => {
  let controller: HomeLayoutController;
  let service: HomeLayoutService;

  const mockService = {
    getAll: jest.fn(),
    findOne: jest.fn(),
    createLayout: jest.fn(),
    updateLayout: jest.fn(),
    StatusUpdateLayout: jest.fn(),
    deleteLayout: jest.fn(),
    createSection: jest.fn(),
    updateSection: jest.fn(),
    StatusupdateSection: jest.fn(),
    deleteSection: jest.fn(),
  };

  const mockReq: any = { user: { id: 'user123' } };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HomeLayoutController],
      providers: [{ provide: HomeLayoutService, useValue: mockService }],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<HomeLayoutController>(HomeLayoutController);
    service = module.get<HomeLayoutService>(HomeLayoutService);
  });

  // ---------------------------------------------------------
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // ---------------------------------------------------------
  it('getAll should call service.getAll()', async () => {
    mockService.getAll.mockResolvedValue([]);

    const res = await controller.getAll(mockReq);

    expect(res).toEqual([]);
    expect(service.getAll).toHaveBeenCalled();
  });

  // ---------------------------------------------------------
  it('findOne should call service.findOne()', async () => {
    const id = '507f1f77bcf86cd799439011';

    mockService.findOne.mockResolvedValue({ _id: id });

    const res = await controller.findOne(mockReq, { id });

    expect(service.findOne).toHaveBeenCalledWith(id);
    expect(res).toEqual({ _id: id });
  });

  // ---------------------------------------------------------
  it('createLayout should call service.createLayout()', async () => {
    const dto = { name: 'Home', slugName: 'home', sportId: '507f1f77bcf86cd799439011' };

    mockService.createLayout.mockResolvedValue({ message: 'Created' });

    const result = await controller.createlayoutout(mockReq, dto);

    expect(service.createLayout).toHaveBeenCalled();
    expect(result).toEqual({ message: 'Created' });
  });

  // ---------------------------------------------------------
  it('updateLayout should call service.updateLayout()', async () => {
    const dto = { name: 'Updated', _id: '507f1f77bcf86cd799439011' };

    mockService.updateLayout.mockResolvedValue({ message: 'Updated' });

    const result = await controller.updateLayout(mockReq, dto);

    expect(service.updateLayout).toHaveBeenCalled();
    expect(result).toEqual({ message: 'Updated' });
  });

  // ---------------------------------------------------------
  it('status update should call service.StatusUpdateLayout()', async () => {
    const id = '507f1f77bcf86cd799439011';

    mockService.StatusUpdateLayout.mockResolvedValue({ message: 'Status Updated' });

    const result = await controller.statusUpdateLayout(mockReq, { id });

    expect(service.StatusUpdateLayout).toHaveBeenCalled();
    expect(result).toEqual({ message: 'Status Updated' });
  });

  // ---------------------------------------------------------
  it('delete should call service.deleteLayout()', async () => {
    const id = '507f1f77bcf86cd799439011';

    mockService.deleteLayout.mockResolvedValue({ message: 'Deleted' });

    const result = await controller.delete(mockReq, { id });

    expect(service.deleteLayout).toHaveBeenCalled();
    expect(result).toEqual({ message: 'Deleted' });
  });

  // ---------------------------------------------------------
  it('createSection: should throw BadRequest if no formData', async () => {
    await expect(
      controller.createSection(mockReq, {}, [])
    ).rejects.toThrow(BadRequestException);
  });

  // ---------------------------------------------------------
  it('createSection: should call service.createSection()', async () => {
    const dto = {
      data: JSON.stringify({
        type: 'HERO',
        layoutId: '507f1f77bcf86cd799439011',
        heroImages: [],
      }),
    };

    mockService.createSection.mockResolvedValue({ message: 'Created' });

    const res = await controller.createSection(mockReq, dto, []);

    expect(service.createSection).toHaveBeenCalled();
    expect(res).toEqual({ message: 'Created' });
  });
});
