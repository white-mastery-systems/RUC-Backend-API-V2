import {
    Injectable,
    HttpException,
    NotFoundException,
    InternalServerErrorException,
    ConflictException,
    BadRequestException
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
    ObjectResponseDto,
    StringResponseDto,
    PaginatedResponseDto,
    ListRequestDto,
    ArrayResponseDto
} from 'src/common/dtos';
import { ACTIVITY, MSG } from 'src/common/constants';
import {
    getPaginationMetadata,
    passwordHash,
    generateSessionKey,
    comparePassword
} from 'src/utils';
import { FileUploadService } from 'src/services';

import { AdminUserRepository } from '../repository/admin-user.repository';
import { AdminUserResponseDto, CreateAdminUserDto, ProfileResponseDto, UpdateAdminUserDto, UpdateUserStatusRequestDto, UpdateProfileRequestDto, ChangePwdRequestDto } from '../dto';
import { AdminRoleRepository } from '../repository';
import { ActivityLogService } from 'src/modules/common/activity-log/service';

@Injectable()
export class AdminUsersService {
    constructor(
        private readonly adminUserRepository: AdminUserRepository,
         private readonly adminRoleRepository: AdminRoleRepository,
        private fileService: FileUploadService,
        private activityLogService: ActivityLogService
    ) { }

    async create(
        createAdminUserDto: CreateAdminUserDto, userDetails
    ): Promise<StringResponseDto> {
        const { email, userRoleId } = createAdminUserDto;

        const isExists = this.adminUserRepository.findByEmail(email);

      const roleExists = this.adminRoleRepository.findOne(userRoleId);

      const [emailExists, role] = await Promise.all([isExists, roleExists]);

      if (emailExists) throw new ConflictException(MSG.ERROR.CONFLICT('Admin User'));

      if (!role) throw new ConflictException(MSG.ERROR.NOT_FOUND('Role'));

        if (createAdminUserDto.password) {
            createAdminUserDto.password = await passwordHash(10, createAdminUserDto.password);
            createAdminUserDto.sessionKey = generateSessionKey();
        }

        createAdminUserDto.createdBy = userDetails.id;
        createAdminUserDto.updatedBy = userDetails.id;

        const user = await this.adminUserRepository.create(createAdminUserDto);
        if (!user) throw new ConflictException(MSG.ERROR.NOT_FOUND('Admin User'));

        await this.activityLogService.logActivity(
  userDetails.id,
  ACTIVITY.AUTH.REGISTER.action,
  ACTIVITY.AUTH.REGISTER.description,
);

        return { message: MSG.COMMON.CREATE('Admin User') };
    }

    async getAll(userDetails): Promise<ArrayResponseDto<AdminUserResponseDto>> {
        try {
            const userList = await this.adminUserRepository.getAll(userDetails);
            if (!userList)
                throw new NotFoundException(MSG.ERROR.NOT_FOUND('Admin User'));
            return new ArrayResponseDto(
                MSG.COMMON.FETCH_ONE('Admin User'),
                plainToInstance(AdminUserResponseDto, userList),
            );
        } catch (error) {
                  if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async getPaginated(listRequestDto: ListRequestDto, userDetails): Promise<PaginatedResponseDto<AdminUserResponseDto>> {
        try {
            const result = await this.adminUserRepository.getPaginated(listRequestDto, userDetails);
            if (!result)
                throw new NotFoundException(MSG.ERROR.NOT_FOUND('Admin User'));
            const dataList = plainToInstance(AdminUserResponseDto, result.list);
            const metaData = getPaginationMetadata(
                result.count,
                listRequestDto.skip,
                listRequestDto.limit,
            );
            return new PaginatedResponseDto(
                MSG.COMMON.FETCH_ALL('Admin User'),
                dataList,
                metaData,
            );
        } catch (error) {
                 if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async findOne(id: string, userId: string): Promise<ObjectResponseDto<AdminUserResponseDto>> {
        try {
            if(id==userId)  
                throw new NotFoundException(MSG.ERROR.NOT_FOUND('Admin User'));
            const userData = await this.adminUserRepository.findOne(id);
            if (!userData)
                throw new NotFoundException(MSG.ERROR.NOT_FOUND('Admin User'));
            return new ObjectResponseDto(
                MSG.COMMON.FETCH_ONE('Admin User'),
                plainToInstance(AdminUserResponseDto, userData),
            );
        } catch (error) {
                  if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async update(updateAdminUserDto: UpdateAdminUserDto, userDetails): Promise<ObjectResponseDto<AdminUserResponseDto>> {
        try {
            const { userRoleId, _id } = updateAdminUserDto;
            const isExists = await this.adminUserRepository.findOne(_id);

            const roleExists = this.adminRoleRepository.findOne(userRoleId);
            
            const [emailExists, role] = await Promise.all([isExists, roleExists]);
            if (!emailExists) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Admin User'));
            if (!role) throw new ConflictException(MSG.ERROR.NOT_FOUND('Role'));

            if (updateAdminUserDto.password) {
                updateAdminUserDto.password = await passwordHash(10, updateAdminUserDto.password);
                updateAdminUserDto.sessionKey = generateSessionKey();
            }

            updateAdminUserDto.updatedBy = userDetails.id;

            const result = await this.adminUserRepository.update(updateAdminUserDto);
            if (!result)
                throw new ConflictException(MSG.ERROR.UPDATE_ERROR('Admin User'));

            await this.activityLogService.logActivity(
  userDetails.id,
  ACTIVITY.ADMIN_USER.UPDATE.action,
  ACTIVITY.ADMIN_USER.UPDATE.description,
);
            return new ObjectResponseDto(
                MSG.COMMON.UPDATE('Admin User'),
                plainToInstance(AdminUserResponseDto, result),
            );
        } catch (error) {
                 if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async statusUpdate(
        updateUserStatusRequestDto: UpdateUserStatusRequestDto, userId
    ): Promise<ObjectResponseDto<AdminUserResponseDto>> {
        try {
            const result = await this.adminUserRepository.statusUpdate(
                updateUserStatusRequestDto,
            );
            if (!result)
                throw new InternalServerErrorException(
                    MSG.ERROR.NOT_FOUND('Admin User'),
                );
                await this.activityLogService.logActivity(
  userId,
    updateUserStatusRequestDto.isActive ? ACTIVITY.ADMIN_USER.STATUS_CHANGE_INACTIVE.action :  ACTIVITY.ADMIN_USER.STATUS_CHANGE_ACTIVE.action,
  updateUserStatusRequestDto.isActive ? ACTIVITY.ADMIN_USER.STATUS_CHANGE_INACTIVE.description :  ACTIVITY.ADMIN_USER.STATUS_CHANGE_ACTIVE.description,
);
            return new ObjectResponseDto(
                MSG.COMMON.STATUS_UPDATE('Admin User'),
                plainToInstance(AdminUserResponseDto, result),
            );
        } catch (error) {
                  if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async profileData(id: any): Promise<ObjectResponseDto<ProfileResponseDto>> {
        try {
          const user = await this.adminUserRepository.findOne(id);
          if (!user) throw new NotFoundException(MSG.ERROR.NOT_FOUND('User'));
          return new ObjectResponseDto(
            MSG.COMMON.FETCH_ONE('User'),
            plainToInstance(ProfileResponseDto, user),
          );
        } catch (error) {
                if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
      }

     async ProfileUpdate(
    profileDto: UpdateProfileRequestDto,
    files: Express.Multer.File[]
  ): Promise<ObjectResponseDto<ProfileResponseDto>> {
    try {
      const { _id } = profileDto;
      const userData = await this.adminUserRepository.findOne(_id);
      if (!userData) throw new NotFoundException(MSG.ERROR.NOT_FOUND('User'));
      const updateData: any = { ...profileDto };

      if (files && files.length) {
        const rootPath = `uploads/profile/company-user`;
        const result = await this.fileService.saveFilesLocally(rootPath, files, []);
        updateData.profile = result[0].url;
      }

      if (updateData.password) {
        updateData.password = await passwordHash(10, updateData.password);
        updateData.sessionKey = generateSessionKey();
      } else {
        delete updateData.password;
      }

      const updatedUser = await this.adminUserRepository.update({
        _id: userData._id,
        ...updateData,
      });
      if (!updatedUser)
        throw new InternalServerErrorException(
          MSG.ERROR.UPDATE_ERROR('Company User'),
        );

        await this.activityLogService.logActivity(
  _id,
  ACTIVITY.ADMIN_USER.UPDATE_PROFILE.action,
  ACTIVITY.ADMIN_USER.UPDATE_PROFILE.description,
);

      return new ObjectResponseDto(
        MSG.COMMON.UPDATE('User Profile'),
        plainToInstance(ProfileResponseDto, updatedUser),
      );
    } catch (error) {
            if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

    async delete(id: string, userId): Promise<StringResponseDto> {
        try {
            const result = await this.adminUserRepository.delete(id);
            if (!result)
                throw new ConflictException(MSG.ERROR.DELETE_ERROR('Admin User'));
            await this.activityLogService.logActivity(
  userId,
  ACTIVITY.ADMIN_USER.DELETE.action,
  ACTIVITY.ADMIN_USER.DELETE.description,
);
            return { message: MSG.COMMON.DELETE('Admin User') };
        } catch (error) {
                  if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
        }
    }

    async changePassword(changePwdRequestDto: ChangePwdRequestDto, userId: string): Promise<StringResponseDto> {
    try {
      const { oldPassword, newPassword } = changePwdRequestDto;

      if(oldPassword==newPassword)
        throw new BadRequestException('New password must be different from the old password.');

      const user = await this.adminUserRepository.findOne(userId);
      if(!user) throw new NotFoundException(MSG.ERROR.NOT_FOUND("User"));

      const isOldPasswordValid = await comparePassword(oldPassword, user.password);
      if(!isOldPasswordValid)  throw new BadRequestException('Old password is incorrect.');

      const newHashPwd = await passwordHash(10, newPassword);
      const sessionKey = generateSessionKey();

      const result = await this.adminUserRepository.updatePwd(newHashPwd, sessionKey, userId);
      if(!result) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('password'));

      return { message: MSG.COMMON.UPDATE('Password') };
    } catch (error) {
           if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }
}
