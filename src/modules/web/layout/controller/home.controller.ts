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
  ListRequestDto,
  sportLayoutResponseDto
} from '../dto';

@Controller('web/home-layout')
export class HomeLayoutController {
  constructor(private readonly layoutService: EventLayoutService) {}

  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Home Layout') })
  @ApiObjectResponse(sportLayoutResponseDto, MSG.COMMON.FETCH_ONE('Home Layout'))
  async findOne(@Request() req: AuthRequest, @Param('name') name: string) {
    return this.layoutService.findHomeLayout();
  }

}
