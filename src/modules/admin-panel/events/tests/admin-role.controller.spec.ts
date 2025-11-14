import { Test, TestingModule } from '@nestjs/testing';
import { AdminRolesController } from '../controller/admin-roles.controller';
import { AdminRolesService } from '../service';
import { StringResponseDto } from 'src/common/dtos';
import { Types } from 'mongoose';

// Mock the Auth decorator
jest.mock('src/common/decorators', () => ({
  Auth: () => jest.fn(),
  ApiObjectResponse: () => jest.fn(),
  ApiPaginatedResponse: () => jest.fn(),
  Permissions: () => jest.fn()
}));

describe('AdminRolesController', () => {
  let controller: AdminRolesController;
  let service: jest.Mocked<AdminRolesService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminRolesController],
      providers: [
        {
          provide: AdminRolesService,
          useValue: {
            create: jest.fn(),
            getAll: jest.fn(),
            getPaginated: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            statusUpdate: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(AdminRolesController);
    service = module.get(AdminRolesService) as jest.Mocked<AdminRolesService>;
  });

  afterEach(() => jest.clearAllMocks());

  it('should create role', async () => {
    service.create.mockResolvedValue({ message: 'Created' } as StringResponseDto);
    const req = { user: { id: '123' } };
    const res = await controller.create(req as any, { name: 'Admin' } as any);
    expect(res.message).toBe('Created');
  });

  it('should get all roles', async () => {
    service.getAll.mockResolvedValue({ data: [{ name: 'Admin' }] } as any);
    const res = await controller.getAll();
    expect(res.data[0].name).toBe('Admin');
  });

  it('should get paginated roles', async () => {
    service.getPaginated.mockResolvedValue({ data: { list: [{ name: 'Admin' }] } } as any);
    const res = await controller.getPaginated({} as any, { user: {} } as any);
    expect(res.data.list[0].name).toBe('Admin');
  });

  it('should find one role', async () => {
    service.findOne.mockResolvedValue({ data: { name: 'Admin' } } as any);
    const res = await controller.findOne({ id: new Types.ObjectId() } as any);
    expect(res.data.name).toBe('Admin');
  });

  it('should update role', async () => {
    service.update.mockResolvedValue({ message: 'Updated' } as any);
    const res = await controller.update({ user: { id: '123' } } as any, { _id: '1' } as any);
    expect(res.message).toBe('Updated');
  });

  it('should update status', async () => {
    service.statusUpdate.mockResolvedValue({ message: 'Status Updated' } as any);
    const res = await controller.statusUpdate({ user: { id: '123' } } as any, { _id: '1' } as any);
    expect(res.message).toBe('Status Updated');
  });

  it('should delete role', async () => {
    service.delete.mockResolvedValue({ message: 'Deleted' } as any);
    const res = await controller.delete({ user: { id: '123' } } as any, { id: '1' } as any);
    expect(res.message).toBe('Deleted');
  });
});
