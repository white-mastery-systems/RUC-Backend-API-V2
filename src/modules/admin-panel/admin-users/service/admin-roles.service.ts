import {
  Injectable,
  HttpException,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import {
  createRoleRequestDto,
  updateRoleRequestDto,
  statusUpdateRoleRequestDto,
  roleResponseDto,
} from '../dto';
import { plainToInstance } from 'class-transformer';
import { AdminRoleRepository } from '../repository';
import {
  ObjectResponseDto,
  StringResponseDto,
  PaginatedResponseDto,
  ListRequestDto,
} from 'src/common/dtos';
import { ACTIVITY, MSG } from 'src/common/constants';
import { getPaginationMetadata } from 'src/utils';
import { ActivityLogService } from 'src/modules/common/activity-log/service';

@Injectable()
export class AdminRolesService {
  constructor(private readonly roleRepository: AdminRoleRepository, private activityLogService: ActivityLogService) {}

  async create(
    createRoleRequestDto: createRoleRequestDto, userId: string
  ): Promise<StringResponseDto> {
    try {
      const isExists = await this.roleRepository.findByName(
        createRoleRequestDto.name,
      );
      if (isExists) throw new ConflictException(MSG.ERROR.CONFLICT('Role'));

      const group = await this.roleRepository.create(createRoleRequestDto);
      if (!group)
        throw new InternalServerErrorException(
          MSG.ERROR.CREATION_ERROR('Role'),
        );
        await this.activityLogService.logActivity(
          userId,ACTIVITY.ROLE.CREATE.action,ACTIVITY.ROLE.CREATE.description);
      return { message: MSG.COMMON.CREATE('Role') };
    } catch (error) {
     if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getAll(): Promise<ObjectResponseDto<roleResponseDto[]>> {
    try {
      const roleList = await this.roleRepository.getAll();
      if (!roleList) throw new NotFoundException(MSG.ERROR.CONFLICT('Role'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Role'),
        plainToInstance(roleResponseDto, roleList),
      );
    } catch (error) {
       if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto,
    userDetails
  ): Promise<PaginatedResponseDto<roleResponseDto>> {
    try {
      const result = await this.roleRepository.getPaginated(listRequestDto, userDetails);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Role'));
      const dataList = plainToInstance(roleResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(
        MSG.COMMON.FETCH_ALL('Role'),
        dataList,
        metaData,
      );
    } catch (error) {
       if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async findOne(id: any): Promise<ObjectResponseDto<roleResponseDto>> {
    try {
      const role = await this.roleRepository.findOne(id);
      if (!role) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Role'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Role'),
        plainToInstance(roleResponseDto, role),
      );
    } catch (error) {
       if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async update(
    updateRoleRequestDto: updateRoleRequestDto, userId: string
  ): Promise<StringResponseDto> {
    try {
      const group = await this.roleRepository.update(updateRoleRequestDto);
      if (!group)
        throw new InternalServerErrorException(
          MSG.ERROR.CREATION_ERROR('Role'),
        );
        await this.activityLogService.logActivity(
  userId,
  ACTIVITY.ROLE.UPDATE.action,
  ACTIVITY.ROLE.UPDATE.description,
);
      return { message: MSG.COMMON.UPDATE('Role') };
    } catch (error) {
       if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async statusUpdate(
    statusUpdateRoleRequestDto: statusUpdateRoleRequestDto, userId: string
  ): Promise<StringResponseDto> {
    try {
      const group = await this.roleRepository.statusUpdate(
        statusUpdateRoleRequestDto,
      );
      if (!group)
        throw new InternalServerErrorException(MSG.ERROR.NOT_FOUND('Role'));
      await this.activityLogService.logActivity(
  userId,
   statusUpdateRoleRequestDto.isActive ? ACTIVITY.ROLE.STATUS_CHANGE_INACTIVE.action : ACTIVITY.ROLE.STATUS_CHANGE_ACTIVE.action,
 statusUpdateRoleRequestDto.isActive ? ACTIVITY.ROLE.STATUS_CHANGE_INACTIVE.description : ACTIVITY.ROLE.STATUS_CHANGE_ACTIVE.description,
);
      return { message: MSG.COMMON.STATUS_UPDATE('Role') };
    } catch (error) {
       if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async delete(id: string, userId: string): Promise<StringResponseDto> {
    try {
      const group = await this.roleRepository.delete(id);
      if (!group)
        throw new InternalServerErrorException(MSG.ERROR.NOT_FOUND('Role'));
      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.ROLE.DELETE.action,
  ACTIVITY.ROLE.DELETE.description,
);
      return { message: MSG.COMMON.DELETE('Role') };
    } catch (error) {
       if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

async getPermissionBasedList(permissionList): Promise<ObjectResponseDto<any>> {
  try {
    const group = await this.roleRepository.getPermissionBasedList(permissionList);

    // Check if group is null/undefined OR empty array
    if (!group || (Array.isArray(group) && group.length === 0)) {
      throw new NotFoundException(MSG.ERROR.NOT_FOUND('Role'));
    }

    return { message: MSG.COMMON.FETCH_ALL('Role'), data: group, status: true };
  } catch (error) {
    if (error instanceof HttpException) throw error;
    throw new InternalServerErrorException(error.message || 'Internal server error');
  }
}
}
