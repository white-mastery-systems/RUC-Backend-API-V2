import { Test, TestingModule } from '@nestjs/testing';
import { EventLayoutService } from '../service/event-layout.service';
import { EventLayoutRepository } from '../repository/event-layout.repository';
import { FileUploadService } from 'src/services/file-upload.service';
import { ActivityLogService } from 'src/modules/common/activity-log/service/activity-log.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('EventLayoutService', () => {
  let service: EventLayoutService;

  const mockRepository = {
    findSport: jest.fn(),
    findOneBySlug: jest.fn(),
    createOrUpdate: jest.fn(),
    findOneById: jest.fn(),
    delete: jest.fn(),
    getAll: jest.fn(),
    findOne: jest.fn(),
    updateSectionList: jest.fn(),
  };

  const mockFileUpload = {
    saveFilesLocally: jest.fn(),
    saveVideosLocally: jest.fn()
  };

  const mockActivity = {
    logActivity: jest.fn()
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventLayoutService,
        { provide: EventLayoutRepository, useValue: mockRepository },
        { provide: FileUploadService, useValue: mockFileUpload },
        { provide: ActivityLogService, useValue: mockActivity }
      ],
    }).compile();

    service = module.get<EventLayoutService>(EventLayoutService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ---------------------------
  // createLayout()
  // ---------------------------
  it('createLayout: should throw if sport not found', async () => {
    mockRepository.findSport.mockResolvedValue(null);

    await expect(
      service.createLayout({ sportId: '1', slugName: 'a' , name: "a"}, '10')
    ).rejects.toThrow(NotFoundException);
  });

  it('createLayout: should throw if slug exists', async () => {
    mockRepository.findSport.mockResolvedValue({ id: '1' });
    mockRepository.findOneBySlug.mockResolvedValue({});

    await expect(
      service.createLayout({ sportId: '1', slugName: 'a' , name: "a"}, '10')
    ).rejects.toThrow(ConflictException);
  });

  it('createLayout: should return success message', async () => {
    mockRepository.findSport.mockResolvedValue({ id: '1' });
    mockRepository.findOneBySlug.mockResolvedValue(null);
    mockRepository.createOrUpdate.mockResolvedValue({});

    expect(
      await service.createLayout({ sportId: '1', slugName: 'a', name: "a" }, '10')
    ).toEqual({ message: 'Event Layout successfully created' });
  });

  // ---------------------------
  // getAll()
  // ---------------------------
  it('getAll: should return all layouts', async () => {
    mockRepository.getAll.mockResolvedValue([{ id: 1 }]);

    const result = await service.getAll();
    expect(result.data.length).toBe(1);
  });

  it('getAll: should throw not found', async () => {
    mockRepository.getAll.mockResolvedValue(null);

    await expect(service.getAll()).rejects.toThrow(NotFoundException);
  });

  // ---------------------------
  // findOne()
  // ---------------------------
  it('findOne: should return layout', async () => {
    mockRepository.findOneById.mockResolvedValue({ id: '100' });

    expect(await service.findOne('100')).toBeDefined();
  });

  it('findOne: should throw not found', async () => {
    mockRepository.findOneById.mockResolvedValue(null);

    await expect(service.findOne('100')).rejects.toThrow(NotFoundException);
  });
});
