import { Body, Controller, Get, Param, Patch, Post, Put, Delete, ValidationPipe, Request, UseInterceptors, UploadedFiles, Query, BadRequestException } from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth, Permissions } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { IsMongoIdDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';
import { FilesInterceptor } from '@nest-lab/fastify-multer';
import { Types } from 'mongoose';
import { EventsService } from '../service';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateEventDto, EventResponseDto } from '../dto';
import { ListRequestDto } from '../dto/request/list.request.dto';

@Auth()
@Controller('admin/events')
export class EventsController {
  constructor(private readonly service: EventsService) { }

  @Permissions('Events:Edit')
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
  schema: {
    type: 'object',
    properties: {
      data: {
        type: 'string',
        description: 'JSON stringified Event object',
        example: JSON.stringify({
          name: "Tech Innovation Summit 2025",
          description: "An international conference showcasing emerging technologies and startups.",
          imageUrl: "https://example.com/images/tech-summit-2025.jpg",
          venue: "Bangalore International Exhibition Centre"
        })
      },
      files: {
        type: 'array',
        items: {
          type: 'string',
          format: 'binary'
        }
      }
    }
  }
})
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Event') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Event'),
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
      CreateEventDto,
      formData.data,
    );

    const errors = await validate(updateRequestDto);
    if (errors.length) {
      const errorMessages = errors.map((error) =>
        Object.values(error.constraints || {}),
      );
      throw new BadRequestException(errorMessages);
    }
    updateRequestDto.userId = req.user.id;
    return this.service.create(updateRequestDto, files, req.user.userName);
  }


  @Permissions('Events:Edit')
  @Put()
  @ApiConsumes('multipart/form-data')
   @ApiBody({
  schema: {
    type: 'object',
    properties: {
      data: {
        type: 'string',
        description: 'JSON stringified Event object',
        example: JSON.stringify({
           _id: "67defc12ab90cd45ef123456",
          name: "Tech Innovation Summit 2025",
          description: "An international conference showcasing emerging technologies and startups.",
          imageUrl: "https://example.com/images/tech-summit-2025.jpg",
          venue: "Bangalore International Exhibition Centre"
        })
      },
      files: {
        type: 'array',
        items: {
          type: 'string',
          format: 'binary'
        }
      }
    }
  }
})
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('Event') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Event'),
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
      CreateEventDto,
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
    return this.service.update(updateRequestDto, files, req.user.userName);
  }


  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Event') })
  @ApiObjectResponse(EventResponseDto, MSG.COMMON.FETCH_ONE('Event'))
  async getAll() {
    return this.service.getAll();
  }
  

  @Permissions('Events:View')
  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Event') })
  @ApiPaginatedResponse(EventResponseDto, MSG.COMMON.FETCH_PAGINATED('Event'))
  getPaginated(@Query(ValidationPipe) listRequestDto: ListRequestDto, @Request() req: AuthRequest) {
    return this.service.getPaginated(listRequestDto, req.user);
  }


  @Permissions('Events:Edit')
  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Event') })
  @ApiObjectResponse(EventResponseDto, MSG.COMMON.FETCH_ONE('Event'))
  async findOne(@Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.findOne(new Types.ObjectId(id));
  }

  @Permissions('Events:Edit')
  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Event') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Event'),
    type: StringResponseDto,
  })
  async statusUpdateLayout(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.statusUpdate(id, req.user.id, req.user.userName);
  }

  @Permissions('Events:Delete')
  @Delete(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Event') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Event'),
    type: StringResponseDto,
  })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.delete(id, req.user.id, req.user.userName);
  }

}
