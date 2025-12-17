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
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
  Delete,
  Query,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ApiPaginatedResponse, Auth, Permissions } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsMongoIdDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';
import { GalleryListRequestDto } from '../dto/request';

import { GalleryService } from '../service';
import { CreateGalleryDto, GalleryResponseDto } from '../dto';
import { FileFieldsInterceptor } from '@nest-lab/fastify-multer';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { extractValidationMessages } from 'src/utils';

@Auth()
@Controller('admin/gallery')
export class GalleryController {
  constructor(private readonly service: GalleryService) { }

  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Gallery') })
  @ApiPaginatedResponse(GalleryResponseDto, MSG.COMMON.FETCH_ALL('Gallery'))
  getAll(@Request() req: AuthRequest) {
    return this.service.getAll();
  }


  @Permissions('Gallery:View')
  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Gallery') })
  @ApiPaginatedResponse(GalleryResponseDto, MSG.COMMON.FETCH_PAGINATED('Gallery'))
  getPaginated(@Query(ValidationPipe) galleryListRequestDto: GalleryListRequestDto, @Request() req: AuthRequest) {
    return this.service.getPaginated(galleryListRequestDto);
  }


  @Permissions('Gallery:View')
  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Gallery') })
  @ApiPaginatedResponse(GalleryResponseDto, MSG.COMMON.FETCH_PAGINATED('Gallery'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.findOne(id);
  }


  @Permissions('Gallery:Edit')
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'string',
          description: 'JSON stringified Gallery object',
          example: JSON.stringify({
            title: "Football Tournament 2026",
            description: "Highlights and gallery of the 2025 football tournament.",
            galleryType: "sports",
            coverImage: "https://example.com/cover.jpg",
            imageUrls: [
              { imageUrl: "https://example.com/gallery/img1.jpg", name: "1" },
              { imageUrl: "https://example.com/gallery/img2.jpg", name: "2" }
            ],
            videos: [
              { videoUrl: "https://youtube.com/watch?v=abc123", videoSource: "youtube", name: "1" },
              { videoUrl: "https://example.com/videos/video1.mp4", videoSource: "file", name: "2" }
            ],
            isActive: true
          })
        },

        imageFileNames: {
          type: 'string',
          description: 'JSON stringified array of image names',
          example: JSON.stringify(["1", "2"])
        },

        videoFileNames: {
          type: 'string',
          description: 'JSON stringified array of video names',
          example: JSON.stringify(["1", "2"])
        },

        imageFiles: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Image files upload (multiple)'
        },

        videoFiles: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Video files upload (multiple)'
        },

        coverImageFiles: {
          type: 'string',
          format: 'binary',
          description: 'Single cover image file upload'
        }
      }
    }
  })
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('Gallery') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Gallery'),
    type: StringResponseDto
  })
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'imageFiles' },
    { name: 'videoFiles' },
    { name: 'coverImageFiles' }
  ]))
  async create(
    @Request() req: AuthRequest,
    @Body() formData: any,
    @UploadedFiles() files: {
      imageFiles: Express.Multer.File[];
      videoFiles: Express.Multer.File[];
      coverImageFiles: Express.Multer.File[];
    }) {
    try {
      if (!formData.data && typeof formData.data != 'string') {
        throw new BadRequestException(MSG.ERROR.INVALID('request'));
      }
      formData.data = JSON.parse(formData.data);
      let imageFileNames = [];
      let videoFileNames = [];

      if (formData && formData.imageFileNames) {
        try {
          imageFileNames = JSON.parse(formData.imageFileNames);
          if (imageFileNames.length != files?.imageFiles?.length) {
            throw new BadRequestException(MSG.ERROR.FILE_MISMATCH);
          }
        } catch (err) {
          console.error("Error parsing imageFileNames:", err);
        }
      }

      if (formData && formData.videoFileNames) {
        try {
          videoFileNames = JSON.parse(formData.videoFileNames);
          if (videoFileNames.length != files?.videoFiles?.length) {
            throw new BadRequestException(MSG.ERROR.FILE_MISMATCH);
          }
        } catch (err) {
          console.error("Error parsing videoFileNames:", err);
        }
      }

      const validatedDto = plainToInstance(CreateGalleryDto, formData.data as object, { enableCircularCheck: true });

      const errors = await validate(validatedDto);
      if (errors.length) {
        const messageList = extractValidationMessages(errors);
        if (messageList instanceof HttpException) throw new BadRequestException(messageList.join(', '));;
        throw new BadRequestException(messageList.join(', '));
      }

      formData.data.id = req.user.id;
      return this.service.createGallery(formData.data, imageFileNames, files?.imageFiles, videoFileNames, files?.videoFiles, files?.coverImageFiles, req.user.id, req.user.userName);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }


  @Permissions('Gallery:Edit')
  @Put()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'string',
          description: 'JSON stringified Gallery object',
          example: JSON.stringify({
            _id: "690d7fc85629816f13838d9b",
            title: "Football Tournament 2025",
            description: "Highlights and gallery of the 2025 football tournament.",
            galleryType: "sports",
            coverImage: "https://example.com/cover.jpg",
            imageUrls: [
              { imageUrl: "https://example.com/gallery/img1.jpg", name: "1" },
              { imageUrl: "https://example.com/gallery/img2.jpg", name: "test" }
            ],
            videos: [
              { videoUrl: "https://youtube.com/watch?v=abc123", videoSource: "youtube", name: "1" },
              { videoUrl: "https://example.com/videos/video1.mp4", videoSource: "file", name: "2" }
            ],
            isActive: true
          })
        },

        imageFileNames: {
          type: 'string',
          description: 'JSON stringified array of image names',
          example: JSON.stringify(["1", "test"])
        },

        videoFileNames: {
          type: 'string',
          description: 'JSON stringified array of video names',
          example: JSON.stringify(["1", "2"])
        },

        imageFiles: {
          type: 'array',
          items: { type: 'string', format: 'binary' }
        },

        videoFiles: {
          type: 'array',
          items: { type: 'string', format: 'binary' }
        },

        coverImageFiles: {
          type: 'string',
          format: 'binary'
        }
      }
    }
  })
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'imageFiles' },
    { name: 'videoFiles' },
    { name: 'coverImageFiles' }
  ]))
  async update(
    @Request() req: AuthRequest,
    @Body() formData: any,
    @UploadedFiles() files: {
      imageFiles?: Express.Multer.File[];
      videoFiles?: Express.Multer.File[];
      coverImageFiles?: Express.Multer.File[];
    }
  ) {
    try {

      if (!formData.data || typeof formData.data !== 'string') {
        throw new BadRequestException(MSG.ERROR.INVALID('request'));
      }

      formData.data = JSON.parse(formData.data);

      let imageFileNames: string[] = [];
      let videoFileNames: string[] = [];

      if (formData.imageFileNames) {
        imageFileNames = JSON.parse(formData.imageFileNames);

        if (files?.imageFiles?.length && imageFileNames.length !== files.imageFiles.length) {
          throw new BadRequestException(MSG.ERROR.FILE_MISMATCH);
        }
      }

      if (formData.videoFileNames) {
        videoFileNames = JSON.parse(formData.videoFileNames);

        if (files?.videoFiles?.length && videoFileNames.length !== files.videoFiles.length) {
          throw new BadRequestException(MSG.ERROR.FILE_MISMATCH);
        }
      }

      const validatedDto = plainToInstance(CreateGalleryDto, formData.data, {
        enableCircularCheck: true
      });

      const errors = await validate(validatedDto);
      if (errors.length) {
        const messageList = extractValidationMessages(errors);
        throw new BadRequestException(messageList.join(', '));
      }

      formData.data.id = req.user.id;

      return this.service.updateGallery(
        formData.data,
        imageFileNames,
        files?.imageFiles || [],
        videoFileNames,
        files?.videoFiles || [],
        files?.coverImageFiles || [],
        req.user.id, req.user.userName
      );

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }


  @Permissions('Gallery:Edit')
  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Gallery') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Gallery'),
    type: StringResponseDto,
  })
  async statusUpdate(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.statusUpdate(id, req.user.id, req.user.userName);
  }


  @Permissions('Gallery:Delete')
  @Delete(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Gallery') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Gallery'),
    type: StringResponseDto,
  })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.deleteGallery(id, req.user.id, req.user.userName);
  }

}