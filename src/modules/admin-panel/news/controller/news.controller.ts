import { Body, Controller, Get, Param, Patch, Post, Put, Delete, ValidationPipe, Request, UseInterceptors, UploadedFiles, Query, BadRequestException } from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { IsMongoIdDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';
import { FilesInterceptor } from '@nest-lab/fastify-multer';
import { Types } from 'mongoose';

import { NewsService } from '../service';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateNewsDto, NewsResponseDto, UpdateNewsDto } from '../dto';
import { ListRequestDto } from '../dto/request/list.request.dto';

@Auth()
@Controller('admin/news')
export class NewsController {
  constructor(private readonly service: NewsService) { }

  @Post()
  @ApiConsumes('multipart/form-data')
 @ApiBody({
  schema: {
    type: 'object',
    properties: {
      data: {
        type: 'string',
        description: 'JSON stringified News object',
        example: JSON.stringify({
          name: "Tech Conference 2025",
          description: "A global tech meetup",
          imageUrl: "https://example.com/news/image1.jpg",
          venue: "Bangalore Convention Center",
          userId: "65bd2c6fcb7fd15c0fcd932a"
        })
      },
      files: {
        type: 'array',
        items: { type: 'string', format: 'binary' }
      }
    }
  }
})
  @ApiOperation({ summary: TITLE.COMMON.CREATE('News') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('News'),
    type: StringResponseDto,
  })
  @UseInterceptors(FilesInterceptor('files'))
  async create(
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
      CreateNewsDto,
      formData.data,
    );

    const errors = await validate(updateRequestDto);
    if (errors.length) {
      const errorMessages = errors.map((error) =>
        Object.values(error.constraints || {}),
      );
      throw new BadRequestException(errorMessages);
    }
    // No need to parse JSON here - class-transformer will handle it
    updateRequestDto.userId = req.user.id;
    return this.service.create(updateRequestDto, files);
  }


  @Put()
  @ApiConsumes('multipart/form-data') @ApiBody({
  schema: {
    type: 'object',
    properties: {
      data: {
        type: 'string',
        description: 'JSON stringified News object',
        example: JSON.stringify({
          name: "Tech Conference 2025",
          description: "A global tech meetup",
          imageUrl: "https://example.com/news/image1.jpg",
          venue: "Bangalore Convention Center",
          userId: "65bd2c6fcb7fd15c0fcd932a"
        })
      },
      files: {
        type: 'array',
        items: { type: 'string', format: 'binary' }
      }
    }
  }
})

  @ApiOperation({ summary: TITLE.COMMON.UPDATE('News') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('News'),
    type: StringResponseDto,
  })
  @UseInterceptors(FilesInterceptor('files'))
  async update(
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
      UpdateNewsDto,
      formData.data,
    );

    const errors = await validate(updateRequestDto);
    if (errors.length) {
      const errorMessages = errors.map((error) =>
        Object.values(error.constraints || {}),
      );
      throw new BadRequestException(errorMessages);
    }
    // No need to parse JSON here - class-transformer will handle it
    updateRequestDto.userId = req.user.id;
    return this.service.update(updateRequestDto, files);
  }


  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('News') })
  @ApiObjectResponse(NewsResponseDto, MSG.COMMON.FETCH_ONE('News'))
  async getAll() {
    return this.service.getAll();
  }


  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('News') })
  @ApiPaginatedResponse(NewsResponseDto, MSG.COMMON.FETCH_PAGINATED('News'))
  getPaginated(@Query(ValidationPipe) listRequestDto: ListRequestDto, @Request() req: AuthRequest) {
    return this.service.getPaginated(listRequestDto, req.user);
  }


  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('News') })
  @ApiObjectResponse(NewsResponseDto, MSG.COMMON.FETCH_ONE('News'))
  async findOne(@Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.findOne(new Types.ObjectId(id));
  }

  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('News') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('News'),
    type: StringResponseDto,
  })
  async statusUpdateLayout(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.statusUpdate(id, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('News') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('News'),
    type: StringResponseDto,
  })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.delete(id, req.user.id);
  }

}
