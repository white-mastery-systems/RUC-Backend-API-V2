import { Test, TestingModule } from '@nestjs/testing';
import { EventLayoutController } from '../controller/event-layout.controller';
import { EventLayoutService } from '../service/event-layout.service';
import { BadRequestException } from '@nestjs/common';
import { EventSectionType } from 'src/common/schemas/events-layout.schema';
import { CreateLayoutRequestDto, UpdateLayoutRequestDto } from '../dto';
import { MSG } from 'src/common/constants';

// ✅ Mock class-validator to skip actual validation
jest.mock('class-validator', () => ({
  ...jest.requireActual('class-validator'),
  validate: jest.fn().mockResolvedValue([]),
}));

// ✅ Mock decorators
jest.mock('src/common/decorators', () => ({
  Auth: () => jest.fn(),
  ApiObjectResponse: () => jest.fn(),
  ApiPaginatedResponse: () => jest.fn(),
  Permissions: () => jest.fn(),
}));

describe('EventLayoutController', () => {
  let controller: EventLayoutController;
  let service: jest.Mocked<EventLayoutService>;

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

  const req = { user: { id: 'user123' } } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventLayoutController],
      providers: [{ provide: EventLayoutService, useValue: mockService }],
    }).compile();

    controller = module.get<EventLayoutController>(EventLayoutController);
    service = module.get(EventLayoutService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAll', () => {
    it('should return all layouts', async () => {
      const mockLayouts = [{ id: '1', name: 'Layout 1' }];
      service.getAll.mockResolvedValue(mockLayouts as any);
      expect(await controller.getAll(req)).toEqual(mockLayouts);
      expect(service.getAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return one layout', async () => {
      const mockLayout = { id: '507f1f77bcf86cd799439011' };
      service.findOne.mockResolvedValue(mockLayout as any);
      const result = await controller.findOne(req, { id: mockLayout.id });
      expect(result).toEqual(mockLayout);
      expect(service.findOne).toHaveBeenCalledWith(mockLayout.id);
    });
  });

  describe('createLayout', () => {
    it('should create a layout', async () => {
      const dto: CreateLayoutRequestDto = { sportId: 'sid', slugName: 'slug' } as any;
      service.createLayout.mockResolvedValue(MSG.COMMON.CREATE('Event Layout') as any);
      const result = await controller.createlayoutout(req, dto);
      expect(service.createLayout).toHaveBeenCalledWith(dto, 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('updateLayout', () => {
    it('should update a layout', async () => {
      const dto: UpdateLayoutRequestDto = { sportId: 'sid', slugName: 'slug' } as any;
      service.updateLayout.mockResolvedValue(MSG.COMMON.UPDATE('Event Layout') as any);
      const result = await controller.updateLayout(req, dto);
      expect(service.updateLayout).toHaveBeenCalledWith(dto, 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('statusUpdateLayout', () => {
    it('should update layout status', async () => {
      service.StatusUpdateLayout.mockResolvedValue(MSG.COMMON.UPDATE('Event Layout') as any);
      const result = await controller.statusUpdateLayout(req, { id: '507f1f77bcf86cd799439011' });
      expect(service.StatusUpdateLayout).toHaveBeenCalledWith('507f1f77bcf86cd799439011', 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('deleteLayout', () => {
    it('should delete layout', async () => {
      service.deleteLayout.mockResolvedValue(MSG.COMMON.DELETE('Event Layout') as any);
      const result = await controller.delete(req, { id: '507f1f77bcf86cd799439011' });
      expect(service.deleteLayout).toHaveBeenCalledWith('507f1f77bcf86cd799439011', 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('createSection', () => {
    it('should create section for HERO type', async () => {
      const formData = {
        data: JSON.stringify({ type: EventSectionType.HERO }),
        fileNames: JSON.stringify(['hero.png']),
      };
      const files: any = [{ filename: 'hero.png' }];
      service.createSection.mockResolvedValue(MSG.COMMON.CREATE('Section') as any);
      const result = await controller.createSection(req, formData, files);
      expect(service.createSection).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should throw BadRequestException for invalid data', async () => {
      const formData = { data: 123 }; // invalid format
      await expect(controller.createSection(req, formData as any, [])).rejects.toThrow(BadRequestException);
    });
  });

  describe('updateSection', () => {
    it('should update section', async () => {
      const formData = {
        data: JSON.stringify({ type: EventSectionType.HERO }),
        fileNames: JSON.stringify(['hero.png']),
      };
      const files: any = [{ filename: 'hero.png' }];
      service.updateSection.mockResolvedValue(MSG.COMMON.UPDATE('Section') as any);
      const result = await controller.updateSection(req, formData, files);
      expect(service.updateSection).toHaveBeenCalled();
      expect(result).toBeDefined();
    });
  });

  describe('statusUpdateSection', () => {
    it('should update section status', async () => {
      service.StatusupdateSection.mockResolvedValue(MSG.COMMON.UPDATE('Section') as any);
      const result = await controller.statusUpdateSection(req, { id: '507f1f77bcf86cd799439011', type: EventSectionType.HERO });
      expect(service.StatusupdateSection).toHaveBeenCalledWith('507f1f77bcf86cd799439011', EventSectionType.HERO, 'user123');
      expect(result).toBeDefined();
    });
  });

  describe('deleteSection', () => {
    it('should delete section', async () => {
      service.deleteSection.mockResolvedValue(MSG.COMMON.DELETE('Section') as any);
      const result = await controller.deleteSection(req, { id: '507f1f77bcf86cd799439011', type: EventSectionType.HERO });
      expect(service.deleteSection).toHaveBeenCalledWith('507f1f77bcf86cd799439011', EventSectionType.HERO, 'user123');
      expect(result).toBeDefined();
    });
  });
});
