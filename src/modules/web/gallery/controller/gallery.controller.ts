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

import { GalleryService } from '../service';
import {
  GalleryResponseDto,
  ListRequestDto
} from '../dto';

@Controller('web/gallery')
export class GalleryController {
  constructor(private readonly galleryService: GalleryService) {}

  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Gallery') })
  @ApiPaginatedResponse(GalleryResponseDto, MSG.COMMON.FETCH_PAGINATED('Gallery'))
  getPaginated(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.galleryService.getPaginated(listRequestDto);
  }

  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Gallery') })
  @ApiPaginatedResponse(GalleryResponseDto, MSG.COMMON.FETCH_PAGINATED('Gallery'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.galleryService.findOne(id);
  }

}
