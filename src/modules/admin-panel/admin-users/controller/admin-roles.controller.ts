import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Param,
  Body,
  ValidationPipe, Query, Request
} from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import {
  ApiObjectResponse,
  ApiPaginatedResponse,
  Auth
} from 'src/common/decorators';
import {
  StringResponseDto,
  IsMongoIdDto,
  ListRequestDto,
} from 'src/common/dtos';
import { MSG, TITLE } from 'src/common/constants';
import { Types } from 'mongoose';
import { AdminRolesService } from '../service';
import {
  createRoleRequestDto,
  updateRoleRequestDto,
  statusUpdateRoleRequestDto,
  roleResponseDto,
} from '../dto';
import { AuthRequest } from 'src/common/interfaces';

@Auth()
@Controller('admin/admin-roles')
export class AdminRolesController {
  constructor(private readonly service: AdminRolesService) { }

  @Post()
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Role') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('Role'),
    type: StringResponseDto,
  })
  create(@Request() req: AuthRequest, @Body(ValidationPipe) createGroupRequestDto: createRoleRequestDto) {
    return this.service.create(createGroupRequestDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Role') })
  @ApiObjectResponse(roleResponseDto, MSG.COMMON.FETCH_ONE('Role'))
  async getAll() {
    return this.service.getAll();
  }

  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Role') })
  @ApiPaginatedResponse(roleResponseDto, MSG.COMMON.FETCH_PAGINATED('Role'))
  getPaginated(@Query(ValidationPipe) listRequestDto: ListRequestDto, @Request() req: AuthRequest) {
    return this.service.getPaginated(listRequestDto, req.user);
  }

  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Role') })
  @ApiObjectResponse(roleResponseDto, MSG.COMMON.FETCH_ONE('Role'))
  async findOne(@Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.findOne(new Types.ObjectId(id));
  }

  @Put()
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('Role') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Role'),
    type: StringResponseDto,
  })
  update(@Request() req: AuthRequest, @Body(ValidationPipe) updateRoleRequestDto: updateRoleRequestDto) {
    return this.service.update(updateRoleRequestDto, req.user.id);
  }

  @Patch('status')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Role') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Role'),
    type: StringResponseDto,
  })
  statusUpdate(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    statusUpdateRoleRequestDto: statusUpdateRoleRequestDto,
  ) {
    return this.service.statusUpdate(statusUpdateRoleRequestDto, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Role') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Role'),
    type: StringResponseDto,
  })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.delete(id, req.user.id);
  }
}
