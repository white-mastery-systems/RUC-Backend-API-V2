import { Test, TestingModule } from '@nestjs/testing';
import { HomeLayoutService } from '../service/home-layout.service';

import { NotFoundException } from '@nestjs/common';

import { HomeLayoutRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { ActivityLogService } from 'src/modules/common/activity-log/service';

describe('HomeLayoutService', () => {
  let service: HomeLayoutService;

  const mockRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    findOneById: jest.fn(),
    createOrUpdate: jest.fn(),
    statusUpdate: jest.fn(),
    delete: jest.fn(),
    updateSectionList: jest.fn(),
  };

  const mockFileService = {
    saveFilesLocally: jest.fn(),
    saveVideosLocally: jest.fn(),
  };

  const mockActivity = {
    logActivity: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HomeLayoutService,

        // FIXED: Correct provider tokens
        { provide: HomeLayoutRepository, useValue: mockRepo },
        { provide: FileUploadService, useValue: mockFileService },
        { provide: ActivityLogService, useValue: mockActivity },
      ],
    }).compile();

    service = module.get<HomeLayoutService>(HomeLayoutService);
  });

  // ---------------------------------------------------------
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ---------------------------------------------------------
  it('createLayout: should throw NotFound if layout missing', async () => {
    mockRepo.find.mockResolvedValue(null);

    await expect(
      service.createLayout({ slugName: 'home', sportId: '1', name: "a" }, 'user1')
    ).rejects.toThrow(NotFoundException);
  });

  // ---------------------------------------------------------
  it('createLayout: should return success', async () => {
    mockRepo.find.mockResolvedValue(true);
    mockRepo.createOrUpdate.mockResolvedValue(true);

    const res = await service.createLayout(
      { slugName: 'home', sportId: '1', name: 'a' },
      'user1'
    );

    expect(res.message).toBe('Home Layout successfully created');
  });

  // ---------------------------------------------------------
  it('findOne: should throw NotFound', async () => {
    mockRepo.findOneById.mockResolvedValue(null);

    await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
  });

  // ---------------------------------------------------------
  it('findOne: should return object', async () => {
    mockRepo.findOneById.mockResolvedValue({ _id: '1' });

    const res = await service.findOne('1');

    expect(res.data._id).toBe('1');
  });

  // ---------------------------------------------------------
  it('deleteLayout: should return success', async () => {
    mockRepo.delete.mockResolvedValue(true);

    const res = await service.deleteLayout('1', 'user1');

    expect(res.message).toBe('Home Layout deleted successfully');
  });
});
