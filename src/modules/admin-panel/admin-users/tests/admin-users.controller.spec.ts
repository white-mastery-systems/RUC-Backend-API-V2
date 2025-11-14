import { Test, TestingModule } from '@nestjs/testing';
import { AdminUsersController } from '../controller';
import { AdminUsersService } from '../service/admin-users.service';
import { BadRequestException } from '@nestjs/common';
import { StringResponseDto } from 'src/common/dtos';

// Mock the Auth decorator
jest.mock('src/common/decorators', () => ({
  Auth: () => jest.fn(),
  ApiObjectResponse: () => jest.fn(),
  ApiPaginatedResponse: () => jest.fn(),
  Permissions: () => jest.fn()
}));

describe('AdminUsersController', () => {
  let controller: AdminUsersController;
  let service: AdminUsersService;

  const mockService = {
    create: jest.fn(),
    getAll: jest.fn(),
    getPaginated: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    statusUpdate: jest.fn(),
    profileData: jest.fn(),
    ProfileUpdate: jest.fn(),
    delete: jest.fn(),
    changePassword: jest.fn(),
  };

  const mockReq = { user: { id: 'admin1' } };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminUsersController],
      providers: [{ provide: AdminUsersService, useValue: mockService }],
    }).compile();

    controller = module.get<AdminUsersController>(AdminUsersController);
    service = module.get<AdminUsersService>(AdminUsersService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should call create', async () => {
    mockService.create.mockResolvedValue({ message: 'Created' });
    const res = await controller.create(mockReq as any, {} as any);
    expect(res.message).toBe('Created');
    expect(service.create).toHaveBeenCalled();
  });

  it('should get all', async () => {
    mockService.getAll.mockResolvedValue({ data: [] });
    await controller.getAll(mockReq as any);
    expect(service.getAll).toHaveBeenCalledWith(mockReq.user);
  });

  it('should get paginated', async () => {
    mockService.getPaginated.mockResolvedValue({ data: [] });
    await controller.getPaginated(mockReq as any, {} as any);
    expect(service.getPaginated).toHaveBeenCalled();
  });

  it('should find one', async () => {
    mockService.findOne.mockResolvedValue({ data: {} });
    await controller.findOne(mockReq as any, { id: '123' });
    expect(service.findOne).toHaveBeenCalled();
  });

  it('should update user', async () => {
    mockService.update.mockResolvedValue({ message: 'Updated' });
    const res = await controller.update(mockReq as any, {} as any);
    expect(res.message).toBe('Updated');
  });

  it('should update status', async () => {
    mockService.statusUpdate.mockResolvedValue({ message: 'Status Updated' });
    await controller.statusUpdate(mockReq as any, {} as any);
    expect(service.statusUpdate).toHaveBeenCalled();
  });

  it('should delete user', async () => {
    mockService.delete.mockResolvedValue({ message: 'Deleted' });
    await controller.delete(mockReq as any, { id: '1' });
    expect(service.delete).toHaveBeenCalled();
  });

  it('should change password', async () => {
    mockService.changePassword.mockResolvedValue({ message: 'Password Updated' });
    await controller.changePassword(mockReq as any, {} as any);
    expect(service.changePassword).toHaveBeenCalled();
  });

  it('should throw BadRequest for invalid file', async () => {
    const invalidFile = [{ mimetype: 'text/plain' }];
    await expect(
      controller.ProfileUpdate(mockReq as any, { data: '{}' }, invalidFile as any),
    ).rejects.toThrow(BadRequestException);
  });
});
