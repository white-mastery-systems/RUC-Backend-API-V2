import { Test, TestingModule } from '@nestjs/testing';
import { NewsService } from '../service';
import { NewsRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('NewsService', () => {
  let service: NewsService;

  const mockRepo = {
    findOneByName: jest.fn(),
    createOrUpdate: jest.fn(),
    findOne: jest.fn(),
    getAll: jest.fn(),
    getPaginated: jest.fn(),
    delete: jest.fn(),
    statusUpdate: jest.fn(),
  };

  const mockFileService = {
    saveFilesLocally: jest.fn(),
  };

  const mockActivityLog = {
    logActivity: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NewsService,
        { provide: NewsRepository, useValue: mockRepo },
        { provide: FileUploadService, useValue: mockFileService },
        { provide: ActivityLogService, useValue: mockActivityLog },
      ],
    }).compile();

    service = module.get<NewsService>(NewsService);
  });

  // -----------------------------------------------------
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // -----------------------------------------------------
  it('create: should throw ConflictException if name exists', async () => {
    mockRepo.findOneByName.mockResolvedValue(true);

    await expect(
      service.create({ name: 'Test', userId: '1' }, [])
    ).rejects.toThrow(ConflictException);
  });

  // -----------------------------------------------------
  it('create: should save image if files exist', async () => {
    mockRepo.findOneByName.mockResolvedValue(false);
    mockFileService.saveFilesLocally.mockResolvedValue([{ url: 'img.jpg' }]);
    mockRepo.createOrUpdate.mockResolvedValue(true);

    const res = await service.create({ name: 'Test', userId: '1' }, [{ mimetype: 'image/png' }]);

    expect(res.message).toBe('News successfully created');
  });

  // -----------------------------------------------------
  it('update: should throw NotFound if news missing', async () => {
    mockRepo.findOne.mockResolvedValue(null);

    await expect(
      service.update({ name: 'Test', userId: '1', _id: '123' }, [])
    ).rejects.toThrow(NotFoundException);
  });

  // -----------------------------------------------------
  it('getAll: should throw NotFound if empty', async () => {
    mockRepo.getAll.mockResolvedValue(null);

    await expect(service.getAll()).rejects.toThrow(NotFoundException);
  });

  // -----------------------------------------------------
  it('findOne: should return news', async () => {
    mockRepo.findOne.mockResolvedValue({ _id: '1', name: 'Test' });

    const res = await service.findOne('1');
    expect(res.data._id).toBe('1');
  });

  // -----------------------------------------------------
  it('statusUpdate: should return success', async () => {
    mockRepo.findOne.mockResolvedValue({ isActive: true });
    mockRepo.statusUpdate.mockResolvedValue(true);

    const res = await service.statusUpdate('1', 'user1');
    expect(res.message).toBe('News Status Status updated successfully');
  });

  // -----------------------------------------------------
  it('delete: should return success', async () => {
    mockRepo.delete.mockResolvedValue(true);

    const res = await service.delete('1', 'user1');
    expect(res.message).toBe('News deleted successfully');
  });
});
