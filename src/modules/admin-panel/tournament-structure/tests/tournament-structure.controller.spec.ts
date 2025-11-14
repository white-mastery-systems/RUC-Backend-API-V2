import { Test, TestingModule } from '@nestjs/testing';
import { TournamentStructureController } from '../controller/tournament-structure.controller';
import { TournamentStructureService } from '../service/tournament-structure.service';
import {
  CreateTournamentStructureDto,
  UpdateTournamentStructureDto,
  UpdateTournamentStructureStatusDto,
} from '../dto';

// Mock the Auth decorator
jest.mock('src/common/decorators', () => ({
  Auth: () => jest.fn(),
  ApiObjectResponse: () => jest.fn(),
  ApiPaginatedResponse: () => jest.fn(),
  Permissions: () => jest.fn()
}));



describe('TournamentStructureController', () => {
  let controller: TournamentStructureController;
  let service: jest.Mocked<TournamentStructureService>;

  const mockService = {
    create: jest.fn(),
    getAll: jest.fn(),
    getPaginated: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    statusUpdate: jest.fn(),
    delete: jest.fn(),
  } as unknown as jest.Mocked<TournamentStructureService>;

  const mockReq = { user: { id: 'user1' } };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TournamentStructureController],
      providers: [{ provide: TournamentStructureService, useValue: mockService }],
    }).compile();

    controller = module.get<TournamentStructureController>(TournamentStructureController);
    service = module.get(TournamentStructureService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should create tournament structure', async () => {
    service.create.mockResolvedValue({ message: 'Created' } as any);
    const dto = { name: 'Cup' } as CreateTournamentStructureDto;
    const result = await controller.create(mockReq as any, dto);
    expect(result.message).toBe('Created');
    expect(service.create).toHaveBeenCalledWith(dto, 'user1');
  });

  it('should get all tournament structures', async () => {
    service.getAll.mockResolvedValue({ data: [{ name: 'League' }] } as any);
    const result = await controller.getAll(mockReq as any);
    expect(result.data[0].name).toBe('League');
    expect(service.getAll).toHaveBeenCalled();
  });

  it('should get paginated list', async () => {
    service.getPaginated.mockResolvedValue({ data: [], meta: {} } as any);
    await controller.getPaginated(mockReq as any, { search: '' } as any);
    expect(service.getPaginated).toHaveBeenCalled();
  });

  it('should find one by id', async () => {
    service.findOne.mockResolvedValue({ data: { _id: '1' } } as any);
    const result = await controller.findOne(mockReq as any, { id: '1' } as any);
    expect(result.data._id).toBe('1');
  });

  it('should update structure', async () => {
    service.update.mockResolvedValue({ message: 'Updated' } as any);
    const dto = { _id: '1', name: 'Updated' } as UpdateTournamentStructureDto;
    await controller.update(mockReq as any, dto);
    expect(service.update).toHaveBeenCalledWith(dto, 'user1');
  });

  it('should update status', async () => {
    service.statusUpdate.mockResolvedValue({ message: 'Status Updated' } as any);
    const dto = { _id: '1', isActive: true } as UpdateTournamentStructureStatusDto;
    await controller.statusUpdate(mockReq as any, dto);
    expect(service.statusUpdate).toHaveBeenCalledWith(dto, 'user1');
  });

  it('should delete structure', async () => {
    service.delete.mockResolvedValue({ message: 'Deleted' } as any);
    await controller.delete(mockReq as any, { id: '1' } as any);
    expect(service.delete).toHaveBeenCalledWith('1', 'user1');
  });
});
