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

import { NewsService } from '../service';
import {
  NewsResponseDto,
  ListRequestDto
} from '../dto';

@Controller('web/news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('News') })
  @ApiPaginatedResponse(NewsResponseDto, MSG.COMMON.FETCH_PAGINATED('News'))
  getPaginated(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.newsService.getPaginated(listRequestDto);
  }

  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('News') })
  @ApiPaginatedResponse(NewsResponseDto, MSG.COMMON.FETCH_PAGINATED('News'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.newsService.findOne(id);
  }

}
