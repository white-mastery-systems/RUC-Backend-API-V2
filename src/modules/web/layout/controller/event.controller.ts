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

import { EventLayoutService } from '../service';
import {
  EventsResponseDto,
  ListRequestDto,
  sportLayoutResponseDto
} from '../dto';

@Controller('web/event')
export class EventLayoutController {
  constructor(private readonly layoutService: EventLayoutService) {}

  @Get(':name')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Events') })
  @ApiObjectResponse(sportLayoutResponseDto, MSG.COMMON.FETCH_ONE('Events'))
  async findOne(@Request() req: AuthRequest, @Param('name') name: string) {
    return this.layoutService.findOne(name);
  }

  
  @Get('layout/:id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Events') })
  @ApiObjectResponse(sportLayoutResponseDto, MSG.COMMON.FETCH_ONE('Events'))
  async findOneLayoyt(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.layoutService.findOneLayout(id);
  }


  @Get('player/:name')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Events') })
  @ApiObjectResponse(sportLayoutResponseDto, MSG.COMMON.FETCH_ONE('Events'))
  async getPlayerList(@Request() req: AuthRequest, @Param('name') name: string) {
    return this.layoutService.getPlayerList(name);
  }

  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Events') })
  @ApiPaginatedResponse(EventsResponseDto, MSG.COMMON.FETCH_PAGINATED('Events'))
  getPaginated(@Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.layoutService.getPaginated(listRequestDto);
  }

}
