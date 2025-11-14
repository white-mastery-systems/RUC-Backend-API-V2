import { Test, TestingModule } from '@nestjs/testing';
import { SportsService } from '../service';
import { SportsRepository } from '../repository';
import { SportsCategoryRepository } from '../../sport-category/repository';
import { TournamentStructureRepository } from '../../tournament-structure/repository';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { ConflictException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateSportsDto } from '../dto';

describe('SportsService', () => {
  let service: SportsService;
  let sportsRepo: jest.Mocked<SportsRepository>;
  let categoryRepo: jest.Mocked<SportsCategoryRepository>;
  let tournamentRepo: jest.Mocked<TournamentStructureRepository>;
  let activityLog: jest.Mocked<ActivityLogService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SportsService,
        {
          provide: SportsRepository,
          useValue: {
            findByName: jest.fn(),
            findOne: jest.fn(),
            getAll: jest.fn(),
            getPaginated: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            statusUpdate: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: SportsCategoryRepository,
          useValue: { findOne: jest.fn() },
        },
        {
          provide: TournamentStructureRepository,
          useValue: { findByIds: jest.fn() },
        },
        {
          provide: ActivityLogService,
          useValue: { logActivity: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<SportsService>(SportsService);
    sportsRepo = module.get(SportsRepository);
    categoryRepo = module.get(SportsCategoryRepository);
    tournamentRepo = module.get(TournamentStructureRepository);
    activityLog = module.get(ActivityLogService);
  });

  // ✅ Test create
  describe('create', () => {
    it('should create a new sport successfully', async () => {
      const dto: CreateSportsDto = {
        name: 'Football',
        categoryId: 'cat123',
        tournamentFormats: ['format1'],
      } as any;

      sportsRepo.findByName.mockResolvedValue([]);
      categoryRepo.findOne.mockResolvedValue({ _id: 'cat123' } as any);
      tournamentRepo.findByIds.mockResolvedValue([{ _id: 'format1' }] as any);
      sportsRepo.create.mockResolvedValue({ _id: 'sport123', name: 'Football' } as any);

      const result = await service.create(dto, 'user1');

      expect(result.message).toContain('created');
      expect(sportsRepo.create).toHaveBeenCalledWith(dto);
      expect(activityLog.logActivity).toHaveBeenCalled();
    });

    it('should throw ConflictException if sport name exists', async () => {
      const dto = { name: 'Cricket', categoryId: 'cat1', tournamentFormats: [] } as any;
      sportsRepo.findByName.mockResolvedValue([{ _id: '1' } as any]);

      await expect(service.create(dto, 'user1')).rejects.toThrow(ConflictException);
    });
  });

  // ✅ Test getAll
  describe('getAll', () => {
    it('should return list of sports', async () => {
      sportsRepo.getAll.mockResolvedValue([{ name: 'Cricket' }] as any);
      const result = await service.getAll();
      expect(result.data.length).toBe(1);
      expect(sportsRepo.getAll).toHaveBeenCalled();
    });

    it('should throw NotFoundException when no sports found', async () => {
      sportsRepo.getAll.mockResolvedValue(null as any);
      await expect(service.getAll()).rejects.toThrow(NotFoundException);
    });
  });

  // ✅ Test delete
  describe('delete', () => {
    it('should delete a sport successfully', async () => {
      sportsRepo.delete.mockResolvedValue(true);
      const result = await service.delete('1', 'user1');
      expect(result.message).toContain('deleted');
      expect(activityLog.logActivity).toHaveBeenCalled();
    });

    it('should throw if delete fails', async () => {
  sportsRepo.delete.mockResolvedValue(false);
  await expect(service.delete('1', 'user1')).rejects.toThrow(ConflictException);
});
  });
});
