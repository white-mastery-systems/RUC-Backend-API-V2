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
import { ApiObjectResponse, ApiPaginatedResponse, Auth } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsMongoIdDto, ListRequestDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';

import { SportsCategoryService } from '../service';
import {
  CreateSportsCategoryDto,
  UpdateSportsCategoryDto,
  SportsCategoryResponseDto,
  UpdateSportsCategoryStatusDto,
  CreatePlayerFormatDto,
  UpdatePlayerFormatDto,
  CategoryAndFormatIdDto
} from '../dto';

@Auth()
@Controller('admin/sport-category')
export class SportsCategoryController {
  constructor(private readonly service: SportsCategoryService) {}

  @Post()
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Sports Category') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('Sports Category'),
    type: StringResponseDto,
  })
  create(@Request() req: AuthRequest, @Body(ValidationPipe) createSportsCategoryDto: CreateSportsCategoryDto) {
    return this.service.create(createSportsCategoryDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Sports Category') })
  @ApiPaginatedResponse(SportsCategoryResponseDto, MSG.COMMON.FETCH_ALL('Sports Category'))
  getAll(@Request() req: AuthRequest) {
    return this.service.getAll();
  }

  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Sports Category') })
  @ApiPaginatedResponse(SportsCategoryResponseDto, MSG.COMMON.FETCH_PAGINATED('Sports Category'))
  getPaginated(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.service.getPaginated(listRequestDto);
  }

  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Sports Category') })
  @ApiObjectResponse(SportsCategoryResponseDto, MSG.COMMON.FETCH_ONE('Sports Category'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.findOne(id);
  }

  @Put()
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('Sports Category') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Sports Category'),
    type: StringResponseDto,
  })
  update(@Request() req: AuthRequest, @Body(ValidationPipe) updateSportsCategoryDto: UpdateSportsCategoryDto) {
    return this.service.update(updateSportsCategoryDto, req.user.id);
  }

  @Post('status')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Sports Category') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Sports Category'),
    type: StringResponseDto,
  })
  statusUpdate(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    updateSportsCategoryStatusDto: UpdateSportsCategoryStatusDto,
  ) {
    return this.service.statusUpdate(updateSportsCategoryStatusDto, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Sports Category') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Sports Category'),
    type: StringResponseDto,
  })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.delete(id, req.user.id);
  }

  @Post('player-format')
  @ApiOperation({ summary: TITLE.COMMON.CREATE('player Formats') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('player Formats'),
    type: StringResponseDto,
  })
  createPlayerFormat(@Request() req: AuthRequest, @Body(ValidationPipe) createPlayerFormatDto: CreatePlayerFormatDto) {
    return this.service.createPlayerFormat(createPlayerFormatDto, req.user.id);
  }

  @Put('player-format')
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('player Formats') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('player Formats'),
    type: StringResponseDto,
  })
  updatePlayerFormat(@Request() req: AuthRequest, @Body(ValidationPipe) updatePlayerFormatDto: UpdatePlayerFormatDto) {
    return this.service.UpdatePlayerFormat(updatePlayerFormatDto, req.user.id);
  }

  @Patch('player-format/:categoryId/:id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('player Formats') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('player Formats'),
    type: StringResponseDto,
  })
  async deletePlayerFormat(@Request() req: AuthRequest, @Param(ValidationPipe) { categoryId, id }: CategoryAndFormatIdDto) {
    return await this.service.deletePlayerFormat(id, categoryId, req.user.id);
  }
}
