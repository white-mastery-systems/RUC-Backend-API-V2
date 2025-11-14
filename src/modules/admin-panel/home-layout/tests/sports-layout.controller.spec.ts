import { Test, TestingModule } from '@nestjs/testing';
import { SportsLayoutController } from '../controller/sports-layout.controller';
import { SportsLayoutService } from '../service/sports-layout.service';
import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';

//Mock decorators
jest.mock('src/common/decorators', () => ({
  Auth: () => jest.fn(),
  ApiObjectResponse: () => jest.fn(),
  ApiPaginatedResponse: () => jest.fn(),
}));

describe('SportsLayoutController', () => {
  let controller: SportsLayoutController;
  let service: SportsLayoutService;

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

  const mockReq = { user: { id: 'user123' } };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SportsLayoutController],
      providers: [{ provide: SportsLayoutService, useValue: mockService }],
    }).compile();

    controller = module.get<SportsLayoutController>(SportsLayoutController);
    service = module.get<SportsLayoutService>(SportsLayoutService);
  });

  afterEach(() => jest.clearAllMocks());

  // --- getAll ---
  describe('getAll', () => {
    it('should return all layouts', async () => {
      const result = [{ id: '1', name: 'Layout A' }];
      mockService.getAll.mockResolvedValue(result);
      expect(await controller.getAll(mockReq as any)).toBe(result);
      expect(mockService.getAll).toHaveBeenCalledTimes(1);
    });
  });

  // --- findOne ---
  describe('findOne', () => {
    it('should return a layout by id', async () => {
      const result = { id: '1', name: 'Layout A' };
      mockService.findOne.mockResolvedValue(result);
      const idDto = { id: '1' };
      expect(await controller.findOne(mockReq as any, idDto)).toBe(result);
      expect(mockService.findOne).toHaveBeenCalledWith('1');
    });
  });

  // --- create layout ---
  describe('createLayout', () => {
    it('should create layout', async () => {
      const dto = { name: 'Test Layout' };
      const result = { message: 'Created' };
      mockService.createLayout.mockResolvedValue(result);
      expect(await controller.createlayoutout(mockReq as any, dto as any)).toBe(result);
      expect(mockService.createLayout).toHaveBeenCalledWith(dto, 'user123');
    });
  });

  // --- update layout ---
  describe('updateLayout', () => {
    it('should update layout', async () => {
      const dto = { name: 'Updated Layout' };
      const result = { message: 'Updated' };
      mockService.updateLayout.mockResolvedValue(result);
      expect(await controller.updateLayout(mockReq as any, dto as any)).toBe(result);
      expect(mockService.updateLayout).toHaveBeenCalledWith(dto, 'user123');
    });
  });

  // --- status update layout ---
  describe('statusUpdateLayout', () => {
    it('should update status', async () => {
      const result = { message: 'Status Updated' };
      mockService.StatusUpdateLayout.mockResolvedValue(result);
      const idDto = { id: '123' };
      expect(await controller.statusUpdateLayout(mockReq as any, idDto)).toBe(result);
      expect(mockService.StatusUpdateLayout).toHaveBeenCalledWith('123', 'user123');
    });
  });

  // --- delete layout ---
  describe('deleteLayout', () => {
    it('should delete layout', async () => {
      const result = { message: 'Deleted' };
      mockService.deleteLayout.mockResolvedValue(result);
      const idDto = { id: '123' };
      expect(await controller.delete(mockReq as any, idDto)).toBe(result);
      expect(mockService.deleteLayout).toHaveBeenCalledWith('123', 'user123');
    });
  });

  // --- createSection ---
  describe('createSection', () => {
    it('should throw error if invalid request', async () => {
      await expect(
        controller.createSection(mockReq as any, { data: null }, [])
      ).rejects.toThrow(BadRequestException);
    });

    it('should call service.createSection', async () => {
      const mockData = { data: JSON.stringify({ type: 'hero', sportId: new Types.ObjectId(),layoutId: new Types.ObjectId()  }), fileNames: '[]' };
      const files = [];
      const result = { message: 'Created Section' };
      mockService.createSection.mockResolvedValue(result);
      expect(await controller.createSection(mockReq as any, mockData, files)).toBe(result);
    });
  });

  // --- updateSection ---
  describe('updateSection', () => {
    it('should throw error if invalid request', async () => {
      await expect(
        controller.updateSection(mockReq as any, { data: null }, [])
      ).rejects.toThrow(BadRequestException);
    });

    it('should call service.updateSection', async () => {
      const mockData = { data: JSON.stringify({ type: 'hero', sportId: new Types.ObjectId(),layoutId: new Types.ObjectId() }), fileNames: '[]' };
      const files = [];
      const result = { message: 'Updated Section' };
      mockService.updateSection.mockResolvedValue(result);
      expect(await controller.updateSection(mockReq as any, mockData, files)).toBe(result);
    });
  });

  // --- status update section ---
  describe('statusUpdateSection', () => {
    it('should update section status', async () => {
      const result = { message: 'Section status updated' };
      mockService.StatusupdateSection.mockResolvedValue(result);
      const params = { id: '1', type: 'hero' };
      expect(await controller.statusUpdateSection(mockReq as any, params)).toBe(result);
      expect(mockService.StatusupdateSection).toHaveBeenCalledWith('1', 'hero', 'user123');
    });
  });

  // --- delete section ---
  describe('deleteSection', () => {
    it('should delete section', async () => {
      const result = { message: 'Section deleted' };
      mockService.deleteSection.mockResolvedValue(result);
      const params = { id: '1', type: 'hero' };
      expect(await controller.deleteSection(mockReq as any, params)).toBe(result);
      expect(mockService.deleteSection).toHaveBeenCalledWith('1', 'hero', 'user123');
    });
  });
});
