import { Test, TestingModule } from '@nestjs/testing';
import { SportsController } from '../controller/sports.controller';
import { SportsService } from '../service';
import {
  CreateSportsDto,
  UpdateSportsDto,
  UpdateSportsStatusDto,
  SportsResponseDto,
} from '../dto';
import { ListRequestDto, IsMongoIdDto } from 'src/common/dtos';

//Mock decorators
jest.mock('src/common/decorators', () => ({
  Auth: () => jest.fn(),
  ApiObjectResponse: () => jest.fn(),
  ApiPaginatedResponse: () => jest.fn(),
}));


describe('SportsController', () => {
  let controller: SportsController;
  let service: jest.Mocked<SportsService>;

  const mockService = {
    create: jest.fn(),
    getAll: jest.fn(),
    getPaginated: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    statusUpdate: jest.fn(),
    delete: jest.fn(),
  };

  const mockReq = { user: { id: 'user123' } };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SportsController],
      providers: [{ provide: SportsService, useValue: mockService }],
    }).compile();

    controller = module.get<SportsController>(SportsController);
    service = module.get(SportsService);
    jest.clearAllMocks();
  });

  // ✅ CREATE
  it('should call service.create with correct args', async () => {
    const dto: CreateSportsDto = { name: 'Football', categoryId: 'cat1', tournamentFormats: [] } as any;
    service.create.mockResolvedValue({ message: 'Sports created successfully' } as any);
    const result = await controller.create(mockReq as any, dto);
    expect(service.create).toHaveBeenCalledWith(dto, 'user123');
    expect(result).toEqual({ message: 'Sports created successfully' });
  });

  // ✅ GET ALL
  it('should call service.getAll', async () => {
    service.getAll.mockResolvedValue({
      status: 200,
      message: 'Fetched sports',
      data: [{ _id: '1', name: 'Cricket', categoryId: 'cat1', isActive: true, isDeleted: false }],
    } as any);
    const result = await controller.getAll(mockReq as any);
    expect(service.getAll).toHaveBeenCalled();
    expect(result.message).toContain('Fetched');
  });

  // ✅ GET PAGINATED
  it('should call service.getPaginated with query params', async () => {
    const dto: ListRequestDto = { search: 'test' } as any;
    service.getPaginated.mockResolvedValue({
      status: 200,
      message: 'Fetched paginated sports',
      data: [{ _id: '1', name: 'Football', categoryId: 'cat1', isActive: true, isDeleted: false }],
      meta: { total: 1, skip: 0, limit: 10 },
    } as any);
    const result = await controller.getPaginated(mockReq as any, dto);
    expect(service.getPaginated).toHaveBeenCalledWith(dto);
    expect(result.message).toContain('Fetched');
  });

  // ✅ FIND ONE
  it('should call service.findOne with id', async () => {
    const dto: IsMongoIdDto = { id: '123' };
    service.findOne.mockResolvedValue({
      status: 200,
      message: 'Fetched one sport',
      data: { _id: '123', name: 'Football', categoryId: 'cat1', isActive: true, isDeleted: false },
    } as any);
    const result = await controller.findOne(mockReq as any, dto);
    expect(service.findOne).toHaveBeenCalledWith('123');
    expect(result.data.name).toBe('Football');
  });

  // ✅ UPDATE
  it('should call service.update', async () => {
    const dto: UpdateSportsDto = { _id: '1', name: 'Football' } as any;
    service.update.mockResolvedValue({
      status: 200,
      message: 'Sports updated successfully',
      data: { _id: '1', name: 'Football' },
    } as any);
    const result = await controller.update(mockReq as any, dto);
    expect(service.update).toHaveBeenCalledWith(dto, 'user123');
    expect(result.message).toContain('updated');
  });

  // ✅ STATUS UPDATE
  it('should call service.statusUpdate', async () => {
    const dto: UpdateSportsStatusDto = { _id: '1', isActive: true } as any;
    service.statusUpdate.mockResolvedValue({
      status: 200,
      message: 'Status updated successfully',
      data: { _id: '1', name: 'Football', isActive: true },
    } as any);
    const result = await controller.statusUpdate(mockReq as any, dto);
    expect(service.statusUpdate).toHaveBeenCalledWith(dto, 'user123');
    expect(result.message).toContain('Status');
  });

  // ✅ DELETE
  it('should call service.delete with correct args', async () => {
    const dto: IsMongoIdDto = { id: '123' };
    service.delete.mockResolvedValue({ message: 'Sports deleted successfully' } as any);
    const result = await controller.delete(mockReq as any, dto);
    expect(service.delete).toHaveBeenCalledWith('123', 'user123');
    expect(result.message).toContain('deleted');
  });
});
