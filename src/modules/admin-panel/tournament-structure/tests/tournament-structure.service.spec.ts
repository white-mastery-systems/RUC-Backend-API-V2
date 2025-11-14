import { Test, TestingModule } from '@nestjs/testing';
import { TournamentStructureService } from '../service/tournament-structure.service';
import { TournamentStructureRepository } from '../repository/tournament-structure.repository';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import {
  CreateTournamentStructureDto,
  UpdateTournamentStructureDto,
  UpdateTournamentStructureStatusDto,
} from '../dto';
import { TournamentStructure } from '../../../../common/schemas';

describe('TournamentStructureService', () => {
  let service: TournamentStructureService;
  let repo: jest.Mocked<TournamentStructureRepository>;
  let logService: jest.Mocked<ActivityLogService>;

  const mockRepo = {
    findByName: jest.fn(),
    create: jest.fn(),
    getAll: jest.fn(),
    getPaginated: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    statusUpdate: jest.fn(),
    delete: jest.fn(),
  } as unknown as jest.Mocked<TournamentStructureRepository>;

  const mockLogService = {
    logActivity: jest.fn(),
  } as unknown as jest.Mocked<ActivityLogService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TournamentStructureService,
        { provide: TournamentStructureRepository, useValue: mockRepo },
        { provide: ActivityLogService, useValue: mockLogService },
      ],
    }).compile();

    service = module.get<TournamentStructureService>(TournamentStructureService);
    repo = module.get(TournamentStructureRepository);
    logService = module.get(ActivityLogService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('create', () => {
    it('should throw ConflictException if structure exists', async () => {
      repo.findByName.mockResolvedValue([{}] as any);
      await expect(service.create({ name: 'Cup' } as CreateTournamentStructureDto, 'user'))
        .rejects.toThrow(ConflictException);
    });

    it('should create a new structure successfully', async () => {
      repo.findByName.mockResolvedValue([]);
      repo.create.mockResolvedValue({ _id: '1', name: 'Cup' } as Partial<TournamentStructure> as any);
      const result = await service.create({ name: 'Cup' } as CreateTournamentStructureDto, 'user');
      expect(result).toEqual({ message: expect.any(String) });
      expect(logService.logActivity).toHaveBeenCalled();
    });
  });

  describe('getAll', () => {
    it('should return all tournament structures', async () => {
      repo.getAll.mockResolvedValue([{ _id: '1', name: 'League' } as Partial<TournamentStructure> as any]);
      const result = await service.getAll();
      expect(result.data[0].name).toBe('League');
      expect(repo.getAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a tournament structure', async () => {
      repo.findOne.mockResolvedValue({ _id: '1', name: 'Knockout' } as Partial<TournamentStructure> as any);
      const result = await service.findOne('1');
      expect(result.data.name).toBe('Knockout');
    });

    it('should throw NotFoundException if not found', async () => {
      repo.findOne.mockResolvedValue(null);
      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should throw ConflictException if name already exists', async () => {
      repo.findByName.mockResolvedValue([{}] as any);
      await expect(service.update({ _id: '1', name: 'League' } as UpdateTournamentStructureDto, 'user'))
        .rejects.toThrow(ConflictException);
    });

    it('should update successfully', async () => {
      repo.findByName.mockResolvedValue([]);
      repo.update.mockResolvedValue({ _id: '1', name: 'Updated League' } as Partial<TournamentStructure> as any);
      const result = await service.update(
        { _id: '1', name: 'Updated League' } as UpdateTournamentStructureDto,
        'user',
      );
      expect(result.data.name).toBe('Updated League');
      expect(logService.logActivity).toHaveBeenCalled();
    });
  });

  describe('statusUpdate', () => {
    it('should update status successfully', async () => {
      repo.statusUpdate.mockResolvedValue({ _id: '1', isActive: true } as Partial<TournamentStructure> as any);
      const dto = { _id: '1', isActive: true } as UpdateTournamentStructureStatusDto;
      const result = await service.statusUpdate(dto, 'user');
      expect(result.data.isActive).toBe(true);
      expect(logService.logActivity).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete successfully', async () => {
      repo.delete.mockResolvedValue(true);
      const result = await service.delete('1', 'user');
      expect(result).toEqual({ message: expect.any(String) });
      expect(logService.logActivity).toHaveBeenCalled();
    });
  });
});
