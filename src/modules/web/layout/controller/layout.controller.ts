import {
  Controller,
  Get,
  Param,
  ValidationPipe,
  Request,
  Query,
} from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiOperation } from '@nestjs/swagger';
import { IsMongoIdDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';

import { LayoutService } from '../service';
import {
  ListRequestDto,
  sportLayoutResponseDto
} from '../dto';

@Controller('web/sport')
export class LayoutController {
  constructor(private readonly layoutService: LayoutService) {}

  @Get(':name')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Tournament') })
  @ApiObjectResponse(sportLayoutResponseDto, MSG.COMMON.FETCH_ONE('Tournament'))
  async findOne(@Request() req: AuthRequest, @Param('name') name: string) {
    return this.layoutService.findOne(name);
  }

  @Get('player/:name')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Tournament') })
  @ApiObjectResponse(sportLayoutResponseDto, MSG.COMMON.FETCH_ONE('Tournament'))
  async getPlayerList(@Request() req: AuthRequest, @Param('name') name: string) {
    return this.layoutService.getPlayerList(name);
  }


  @Get('layout/:id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Events') })
  @ApiObjectResponse(sportLayoutResponseDto, MSG.COMMON.FETCH_ONE('Events'))
  async findOneLayoyt(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.layoutService.findOneLayout(id);
  }

  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Events') })
  @ApiPaginatedResponse(sportLayoutResponseDto, MSG.COMMON.FETCH_PAGINATED('Events'))
  getPaginated(@Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.layoutService.getPaginated(listRequestDto);
  }

}
