import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  ValidationPipe,
  Request,
  Query,
} from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth, Permissions } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsMongoIdDto, ListRequestDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';

import { SportsService } from '../service';
import {
  CreateSportsDto,
  UpdateSportsDto,
  UpdateSportsStatusDto,
  SportsResponseDto
} from '../dto';

@Auth()
@Controller('admin/sports')
export class SportsController {
  constructor(private readonly service: SportsService) {}

  @Permissions('Sports:Edit')
  @Post()
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Sports') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('Sports'),
    type: StringResponseDto,
  })
  create(@Request() req: AuthRequest, @Body(ValidationPipe) createSportsDto: CreateSportsDto) {
    return this.service.create(createSportsDto, req.user.id, req.user.userName);
  }

  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Sports') })
  @ApiPaginatedResponse(SportsResponseDto, MSG.COMMON.FETCH_ALL('Sports'))
  getAll(@Request() req: AuthRequest) {
    return this.service.getAll();
  }

  @Permissions('Sports:View')
  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Sports') })
  @ApiPaginatedResponse(SportsResponseDto, MSG.COMMON.FETCH_PAGINATED('Sports'))
  getPaginated(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.service.getPaginated(listRequestDto);
  }

  @Permissions('Sports:Edit')
  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Sports') })
  @ApiObjectResponse(SportsResponseDto, MSG.COMMON.FETCH_ONE('Sports'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.findOne(id);
  }

  @Permissions('Sports:Edit')
  @Put()
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('Sports') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Sports'),
    type: StringResponseDto,
  })
  update(@Request() req: AuthRequest, @Body(ValidationPipe) updateSportDto: UpdateSportsDto) {
    return this.service.update(updateSportDto, req.user.id, req.user.userName);
  }

  @Permissions('Sports:Edit')
  @Post('status')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Sports') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Sports'),
    type: StringResponseDto,
  })
  statusUpdate(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    updateSportsStatusDto: UpdateSportsStatusDto,
  ) {
    return this.service.statusUpdate(updateSportsStatusDto, req.user.id, req.user.userName);
  }

  @Permissions('Sports:Delete')
  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Sports') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Sports'),
    type: StringResponseDto,
  })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.delete(id, req.user.id, req.user.userName);
  }

}
