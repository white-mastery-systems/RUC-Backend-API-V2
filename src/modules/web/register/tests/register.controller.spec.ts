// import { Test, TestingModule } from '@nestjs/testing';

// import { TournamentStructureService } from '../service';
// import { CreateTournamentStructureDto, UpdateTournamentStructureDto, UpdateTournamentStructureStatusDto } from '../dto';
// import { AuthRequest } from 'src/common/interfaces';
// import { ListRequestDto } from 'src/common/dtos';
// import { ListTypes } from 'src/common/enums';
// import { TournamentStructureController } from '../controller';

// // Mock the Auth decorator
// jest.mock('src/common/decorators', () => ({
//   Auth: () => jest.fn(),
//   ApiObjectResponse: () => jest.fn(),
//   ApiPaginatedResponse: () => jest.fn(),
//   Permissions: () => jest.fn()
// }));

// describe('TournamentStructureController', () => {
//   let controller: TournamentStructureController;
//   let service: TournamentStructureService;

//   const mockService = {
//     create: jest.fn(),
//     getAll: jest.fn(),
//     getPaginated: jest.fn(),
//     findOne: jest.fn(),
//     update: jest.fn(),
//     statusUpdate: jest.fn(),
//     delete: jest.fn(),
//   };

//   const mockRequest = {
//     user: {
//       id: 'id',
//     },
//   } as AuthRequest;

//   beforeEach(async () => {
//     const module: TestingModule = await Test.createTestingModule({
//       controllers: [TournamentStructureController],
//       providers: [{ provide: TournamentStructureService, useValue: mockService }],
//     }).compile();

//     controller = module.get<TournamentStructureController>(TournamentStructureController);
//     service = module.get<TournamentStructureService>(TournamentStructureService);
//   });

//   it('should create a SportsCategory', async () => {
//     const dto: CreateTournamentStructureDto = { name: 'SportsCategory A' } as any;
//     const result = { message: 'SportsCategory created successfully' };
//     mockService.create.mockResolvedValue(result);

//     expect(await controller.create(mockRequest, dto)).toBe(result);
//     expect(mockService.create).toHaveBeenCalledWith(dto);
//   });

//   it('should fetch all SportsCategory', async () => {
//     const result = [{ name: 'SportsCategory A' }];
//     mockService.getAll.mockResolvedValue(result);

//     expect(await controller.getAll(mockRequest)).toBe(result);
//     expect(mockService.getAll).toHaveBeenCalledWith(mockRequest.user.companyId);
//   });

//   it('should fetch paginated SportsCategory', async () => {
//    const dto: ListRequestDto = {
//     search: '',
//     listType: ListTypes.ALL,
//     skip: 0,
//     limit: 10,
//     sort: 'createdAt:desc',
//   };
//     const result = { data: [], total: 0 };
//     mockService.getPaginated.mockResolvedValue(result);

//     expect(await controller.getPaginated(mockRequest, dto)).toBe(result);
//     expect(mockService.getPaginated).toHaveBeenCalledWith(dto, mockRequest.user.companyId);
//   });

//   it('should fetch a single SportsCategory', async () => {
//     const id = 'SportsCategory';
//     const result = { name: 'SportsCategory A' };
//     mockService.findOne.mockResolvedValue(result);

//     expect(await controller.findOne(mockRequest, { id })).toBe(result);
//     expect(mockService.findOne).toHaveBeenCalledWith(id, mockRequest.user.companyId);
//   });

//   it('should update a SportsCategory', async () => {
//     const dto: UpdateTournamentStructureDto = { id: 'SportsCategory', name: 'Updated' } as any;
//     const result = { message: 'SportsCategory updated successfully' };
//     mockService.update.mockResolvedValue(result);

//     expect(await controller.update(mockRequest, dto)).toBe(result);
//     expect(mockService.update).toHaveBeenCalledWith(dto);
//   });

//   it('should update SportsCategory status', async () => {
//     const dto: UpdateTournamentStructureStatusDto = { id: 'SportsCategory', status: true } as any;
//     const result = { message: 'Status updated successfully' };
//     mockService.statusUpdate.mockResolvedValue(result);

//     expect(await controller.statusUpdate(mockRequest, dto)).toBe(result);
//     expect(mockService.statusUpdate).toHaveBeenCalledWith(dto);
//   });

//   it('should delete a SportsCategory', async () => {
//     const id = 'SportsCategory';
//     const result = { message: 'SportsCategory deleted successfully' };
//     mockService.delete.mockResolvedValue(result);

//     expect(await controller.delete(mockRequest, { id })).toBe(result);
//     expect(mockService.delete).toHaveBeenCalledWith(id, mockRequest.user.companyId);
//   });
// });
