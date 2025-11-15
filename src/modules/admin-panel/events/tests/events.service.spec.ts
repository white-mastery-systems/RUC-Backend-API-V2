import { Test, TestingModule } from '@nestjs/testing';

import { FileUploadService } from 'src/services/file-upload.service';
import { ActivityLogService } from 'src/modules/common/activity-log/service/activity-log.service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { EventsService } from '../service';
import { EventsRepository } from '../repository';

describe('EventsService', () => {
  let service: EventsService;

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
        EventsService,
        { provide: EventsRepository, useValue: mockRepo },
        { provide: FileUploadService, useValue: mockFileService },
        { provide: ActivityLogService, useValue: mockActivityLog },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ------------------------------------------------------------
  // create()
  // ------------------------------------------------------------
  it('create: should throw ConflictException if name exists', async () => {
    mockRepo.findOneByName.mockResolvedValue(true);

    await expect(
      service.create({ name: 'Event1', userId: 'u1' }, [])
    ).rejects.toThrow(ConflictException);
  });

  it('create: should save image if files uploaded', async () => {
    mockRepo.findOneByName.mockResolvedValue(null);
    mockFileService.saveFilesLocally.mockResolvedValue([{ url: 'img.jpg' }]);
    mockRepo.createOrUpdate.mockResolvedValue(true);

    const result = await service.create({ name: 'Event1', userId: 'u1' }, [{ file: 1 }]);

    expect(result).toEqual({ message: 'Event successfully created' });
  });

  // ------------------------------------------------------------
  // update()
  // ------------------------------------------------------------
  it('update: should throw NotFound if event missing', async () => {
    mockRepo.findOne.mockResolvedValue(null);

    await expect(
      service.update({ _id: '1', name: 'abc', userId: 'u1' }, [])
    ).rejects.toThrow(NotFoundException);
  });

  it('update: should throw Conflict if name exists for another event', async () => {
    mockRepo.findOne.mockResolvedValue({ id: '1' });
    mockRepo.findOneByName.mockResolvedValue(true);

    await expect(
      service.update({ _id: '1', name: 'abc', userId: 'u1' }, [])
    ).rejects.toThrow(ConflictException);
  });

  // ------------------------------------------------------------
  // getAll()
  // ------------------------------------------------------------
  it('getAll: should throw NotFoundException if empty', async () => {
    mockRepo.getAll.mockResolvedValue(null);
    await expect(service.getAll()).rejects.toThrow(NotFoundException);
  });

  it('getAll: should return list', async () => {
    mockRepo.getAll.mockResolvedValue([{ id: 1 }]);
    const result = await service.getAll();
    expect(result.data.length).toBe(1);
  });

  // ------------------------------------------------------------
  // findOne()
  // ------------------------------------------------------------
  it('findOne: should throw NotFoundException', async () => {
    mockRepo.findOne.mockResolvedValue(null);
    await expect(service.findOne('x')).rejects.toThrow(NotFoundException);
  });

  it('findOne: should return event', async () => {
  mockRepo.findOne.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });

  const res = await service.findOne('507f1f77bcf86cd799439011');

  expect(res.data._id).toBe('507f1f77bcf86cd799439011');
});

  // ------------------------------------------------------------
  // statusUpdate()
  // ------------------------------------------------------------
  it('statusUpdate: should throw ConflictException if event missing', async () => {
    mockRepo.findOne.mockResolvedValue(null);
    await expect(service.statusUpdate('123', 'u1')).rejects.toThrow(ConflictException);
  });

  it('statusUpdate: should return success', async () => {
    mockRepo.findOne.mockResolvedValue({ isActive: true });
    mockRepo.statusUpdate.mockResolvedValue(true);

    const res = await service.statusUpdate('123', 'u1');
    expect(res.message).toBe('Event Status Status updated successfully');
  });

  // ------------------------------------------------------------
  // delete()
  // ------------------------------------------------------------
  it('delete: should throw NotFoundException', async () => {
    mockRepo.delete.mockResolvedValue(null);
    await expect(service.delete('10', 'u1')).rejects.toThrow(NotFoundException);
  });

  it('delete: should return success', async () => {
    mockRepo.delete.mockResolvedValue(true);

    const res = await service.delete('10', 'u1');
    expect(res.message).toBe('Event deleted successfully');
  });
});
