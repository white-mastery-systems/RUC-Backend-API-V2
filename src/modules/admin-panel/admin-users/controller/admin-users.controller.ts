import { Body, Controller, Get, Param, Patch, Post, Put, ValidationPipe, Request, UseInterceptors, UploadedFiles, Query, BadRequestException } from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth, Permissions } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { IsMongoIdDto, ListRequestDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';
import { FilesInterceptor } from '@nest-lab/fastify-multer';
import { Types } from 'mongoose';

import { AdminUsersService } from '../service';
import { AdminUserResponseDto, CreateAdminUserDto, UpdateAdminUserDto, UpdateUserStatusRequestDto, UpdateProfileRequestDto, ProfileResponseDto, ChangePwdRequestDto } from '../dto';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

@Auth()
@Controller('admin/admin-users')
export class AdminUsersController {
    constructor(private readonly service: AdminUsersService) { }

    @Permissions('User:Edit')
    @Post()
    @ApiOperation({ summary: TITLE.COMMON.CREATE('Admin User') })
    @ApiResponse({
        status: 200,
        description: MSG.COMMON.CREATE('Admin User'),
        type: StringResponseDto,
    })
    create(
        @Request() req: AuthRequest,
        @Body(ValidationPipe) createAdminUserDto: CreateAdminUserDto,
    ) {
        return this.service.create(createAdminUserDto, req.user);
    }

    // @Permissions('User:View')
    @Get()
    @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Admin User') })
    @ApiPaginatedResponse(AdminUserResponseDto, MSG.COMMON.FETCH_ALL('Admin User'))
    getAll(@Request() req: AuthRequest) {
        return this.service.getAll(req.user);
    }

    @Permissions('User:View')
    @Get('list')
    @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Admin User') })
    @ApiPaginatedResponse(
        AdminUserResponseDto,
        MSG.COMMON.FETCH_PAGINATED('Admin User'),
    )
    getPaginated(
        @Request() req: AuthRequest,
        @Query(ValidationPipe) listRequestDto: ListRequestDto,
    ) {
        return this.service.getPaginated(listRequestDto, req.user);
    }

    @Permissions('User:Edit')
    @Get(':id')
    @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Admin User') })
    @ApiObjectResponse(AdminUserResponseDto, MSG.COMMON.FETCH_ONE('Admin User'))
    async findOne(
        @Request() req: AuthRequest,
        @Param(ValidationPipe) { id }: IsMongoIdDto,
    ) {
        return this.service.findOne(id, req.user.id);
    }

    @Permissions('User:Edit')
    @Put()
    @ApiOperation({ summary: TITLE.COMMON.UPDATE('Admin User') })
    @ApiResponse({
        status: 200,
        description: MSG.COMMON.UPDATE('Admin User'),
        type: StringResponseDto,
    })
    update(
        @Request() req: AuthRequest,
        @Body(ValidationPipe) updateAdminUserDto: UpdateAdminUserDto,
    ) {
        return this.service.update(updateAdminUserDto, req.user);
    }

    @Permissions('User:Edit')
    @Post('status')
    @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Admin User') })
    @ApiResponse({
        status: 200,
        description: MSG.COMMON.STATUS_UPDATE('Admin User'),
        type: StringResponseDto,
    })
    statusUpdate(
        @Request() req: AuthRequest,
        @Body(ValidationPipe)
        updateUserStatusRequestDto: UpdateUserStatusRequestDto,
    ) {
        return this.service.statusUpdate(updateUserStatusRequestDto, req.user.id, req.user.userName);
    }

    @Get('profile')
    @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('User') })
    @ApiObjectResponse(ProfileResponseDto, MSG.COMMON.FETCH_ONE('User'))
    async profileData(@Request() req: AuthRequest) {
      return this.service.profileData(new Types.ObjectId(req.user.id));
    }

    // @Permissions('User:Edit')
    @Put('profile')
    @ApiConsumes('multipart/form-data')
    @ApiBody({ type: UpdateProfileRequestDto })
    @ApiOperation({ summary: TITLE.COMMON.UPDATE('Admin User Profile') })
    @ApiResponse({
        status: 200,
        description: MSG.COMMON.UPDATE('Admin User Profile'),
        type: StringResponseDto,
    })
    @UseInterceptors(FilesInterceptor('files'))
    async ProfileUpdate(
        @Request() req: AuthRequest,
        @Body() formData,
        @UploadedFiles() files: Express.Multer.File[],
    ) {
        const allowedImageTypes = [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
        ];
    if (files && files.length > 0) {
      for (const file of files) {
        if (!allowedImageTypes.includes(file.mimetype)) {
          throw new BadRequestException(
            'Only JPG, PNG, GIF, and WebP images are allowed!',
          );
        }
      }
    }

    if (typeof formData.data === 'string') {
      formData.data = JSON.parse(formData.data);
    }
    const updateRequestDto = plainToInstance(
      UpdateProfileRequestDto,
      formData.data,
    );
    
    const errors = await validate(UpdateProfileRequestDto);
    if (errors.length) {
      const errorMessages = errors.map((error) =>
        Object.values(error.constraints || {}),
      );
      throw new BadRequestException(errorMessages);
    }
    // No need to parse JSON here - class-transformer will handle it
        updateRequestDto._id = req.user.id;
        return this.service.ProfileUpdate(updateRequestDto, files);
    }

    @Permissions('User:Edit')
    @Patch(':id')
    @ApiOperation({ summary: TITLE.COMMON.DELETE('Admin User') })
    @ApiResponse({
        status: 200,
        description: MSG.COMMON.DELETE('Admin User'),
        type: StringResponseDto,
    })
    async delete(
        @Request() req: AuthRequest,
        @Param(ValidationPipe) { id }: IsMongoIdDto,
    ) {
        return await this.service.delete(id, req.user.id, req.user.userName);
    }

    // @Permissions('User:Edit')
    @Patch('changepwd')
    @ApiOperation({ summary: "Change account password" })
    @ApiResponse({
      status: 200, 
      description: MSG.COMMON.UPDATE('Updated'),
      type: StringResponseDto
    })
  async changePassword(@Request() req: AuthRequest, @Body(ValidationPipe) changePwdRequestDto: ChangePwdRequestDto) {
    return this.service.changePassword(changePwdRequestDto, req.user.id);
  }
}
