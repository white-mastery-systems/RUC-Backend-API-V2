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
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
  Delete,
} from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth, Permissions } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsMongoIdDto, ListRequestDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';

import { SportsLayoutService } from '../service';
import {
  SportsLayoutResponseDto,
  CreateLayoutSportRequestDto,
  UpdateLayoutSportRequestDto,
  SaveLayoutSectionDto
} from '../dto';
import { FilesInterceptor } from '@nest-lab/fastify-multer';
import { SectionType } from 'src/common/schemas/sports-layouts.schema';
import { plainToInstance } from 'class-transformer';
import { validate, IsMongoId } from 'class-validator';
import { extractValidationMessages } from 'src/utils';

// DTO for validating section route parameters
class SportLayoutSectionParamsDto {
  @IsMongoId()
  id: string;

  @IsMongoId()
  sectionId: string;
}

@Auth()
@Controller('admin/sports-layout')
export class SportsLayoutController {
  constructor(private readonly service: SportsLayoutService) {}

  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Sports') })
  @ApiPaginatedResponse(SportsLayoutResponseDto, MSG.COMMON.FETCH_ALL('Sports'))
  getAll(@Request() req: AuthRequest) {
    return this.service.getAll();
  }

  @Permissions('Sports_Layout:Edit')
  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Sports') })
  @ApiObjectResponse(SportsLayoutResponseDto, MSG.COMMON.FETCH_ONE('Sports'))
  async findOne(@Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.findOne(id);
  }
  
  @Permissions('Sports_Layout:View')
  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Sports Layout') })
  @ApiPaginatedResponse(SportsLayoutResponseDto, MSG.COMMON.FETCH_PAGINATED('Sports Layout'))
  getPaginated(@Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.service.getPaginated(listRequestDto);
  }

  @Permissions('Sports_Layout:Edit')
  @Post()
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Sports Layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('Sports Layout'),
    type: StringResponseDto
  })
  createlayoutout(@Request() req: AuthRequest, @Body(ValidationPipe) createLayoutRequestDto: CreateLayoutSportRequestDto) {
    return this.service.createLayout(createLayoutRequestDto, req.user.id,  req.user.userName);
  }

  @Permissions('Sports_Layout:Edit')
  @Put()
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('Sports layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Sports layout'),
    type: StringResponseDto
  })
  updateLayout(
    @Request() req: AuthRequest,
    @Body(ValidationPipe) updateLayoutRequestDto: UpdateLayoutSportRequestDto
  ) {
    return this.service.updateLayout(updateLayoutRequestDto, req.user.id,  req.user.userName);
  }

  @Permissions('Sports_Layout:Edit')
  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('layout'),
    type: StringResponseDto,
  })
  async statusUpdateLayout(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.StatusUpdateLayout(id, req.user.id,  req.user.userName);
  }

  @Permissions('Sports_Layout:Delete')
  @Delete(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('layout'),
    type: StringResponseDto,
  })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.deleteLayout(id, req.user.id,  req.user.userName);
  }

  @Permissions('Sports_Layout:Edit')
  @Post('section')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'string',
          description: 'JSON stringified section layout object',
          example: JSON.stringify({
            sportId: "68ca3a54d660b6c1f1e3da1c",
            layoutId: "68eddaaa23ffcc882adea07c",
            type: "video_gallery",
            rank: 8,
            videos: [
              {
                title: "Opening Ceremony Highlights",
                videoUrl: "uploads/layouts/68ca3a54d660b6c1f1e3da1c/video1.mp4",
                videoName: "video1",
                thumbnailUrl: "uploads/layouts/68ca3a54d660b6c1f1e3da1c/video1-thumb.jpg",
                duration: 120,
                rank: 1
              }
            ]
          })
        },
        fileNames: {
          type: 'string',
          description: 'JSON stringified array of uploaded file names',
          example: JSON.stringify(["video1"])
        },
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary'
          },
          description: 'Uploaded files (images/videos)'
        }
      }
    }
  })
  @ApiOperation({ summary: TITLE.COMMON.CREATE('layout section') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('Section'),
    type: StringResponseDto
  })
  @UseInterceptors(FilesInterceptor('files'))
  async createSection(
    @Request() req: AuthRequest,
    @Body() formData: any,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    try {
      if (!formData.data || typeof formData.data !== 'string') {
        throw new BadRequestException(MSG.ERROR.INVALID('request'));
      }

      formData.data = JSON.parse(formData.data);
      const { type } = formData.data;
      let fileNames = [];

      // Check if this section type requires files
      if ([
        SectionType.HERO,
        SectionType.TOURNAMENT_DETAILS,
        SectionType.CTA_BAND,
        SectionType.HANDBOOK,
        SectionType.PHOTO_GALLERY,
        SectionType.VIDEO_GALLERY
      ].includes(type)) {
        if (formData.fileNames && typeof formData.fileNames === 'string') {
          fileNames = JSON.parse(formData.fileNames);
        }
        if (fileNames.length !== files.length) {
          throw new BadRequestException(MSG.ERROR.FILE_MISMATCH);
        }
      }

      if (!type) {
        throw new BadRequestException('Section type is required');
      }

      // Validate using the unified SaveLayoutSectionDto
      const validatedDto: SaveLayoutSectionDto = plainToInstance(
        SaveLayoutSectionDto,
        formData.data as object,
        { enableCircularCheck: true }
      );

      const errors = await validate(validatedDto);
      if (errors.length) {
        const messageList = extractValidationMessages(errors);
        throw new BadRequestException(messageList.join(', '));
      }

      return this.service.createSection(formData.data, fileNames, files, req.user.id,  req.user.userName);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Permissions('Sports_Layout:Edit')
  @Put('section')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'string',
          description: 'JSON stringified section layout object (must include _id for update)',
          example: JSON.stringify({
            _id: "68eddaaa23ffcc882adea07d",
            sportId: "68ca3a54d660b6c1f1e3da1c",
            layoutId: "68eddaaa23ffcc882adea07c",
            type: "video_gallery",
            rank: 8,
            videos: [
              {
                title: "Opening Ceremony Highlights",
                videoUrl: "uploads/layouts/68ca3a54d660b6c1f1e3da1c/video1.mp4",
                videoName: "video1",
                thumbnailUrl: "uploads/layouts/68ca3a54d660b6c1f1e3da1c/video1-thumb.jpg",
                duration: 120,
                rank: 1
              }
            ]
          })
        },
        fileNames: {
          type: 'string',
          description: 'JSON stringified array of uploaded file names',
          example: JSON.stringify(["video1"])
        },
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary'
          },
          description: 'Uploaded files (images/videos)'
        }
      }
    }
  })
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('layout section') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Section'),
    type: StringResponseDto
  })
  @UseInterceptors(FilesInterceptor('files'))
  async updateSection(
    @Request() req: AuthRequest,
    @Body() formData: any,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    try {
      if (!formData.data || typeof formData.data !== 'string') {
        throw new BadRequestException(MSG.ERROR.INVALID('request'));
      }

      formData.data = JSON.parse(formData.data);
      const { type } = formData.data;
      let fileNames = [];

      // Check if this section type requires files
      if ([
        SectionType.HERO,
        SectionType.TOURNAMENT_DETAILS,
        SectionType.CTA_BAND,
        SectionType.HANDBOOK,
        SectionType.PHOTO_GALLERY,
        SectionType.VIDEO_GALLERY
      ].includes(type)) {
        if (formData.fileNames && typeof formData.fileNames === 'string') {
          fileNames = JSON.parse(formData.fileNames);
        }
        if (fileNames.length !== files.length) {
          throw new BadRequestException(MSG.ERROR.FILE_MISMATCH);
        }
      }

      if (!type) {
        throw new BadRequestException('Section type is required');
      }

      // Validate using the unified SaveLayoutSectionDto
      const validatedDto: SaveLayoutSectionDto = plainToInstance(
        SaveLayoutSectionDto,
        formData.data as object,
        { enableCircularCheck: true }
      );

      const errors = await validate(validatedDto);
      if (errors.length) {
        const messageList = extractValidationMessages(errors);
        throw new BadRequestException(messageList.join(', '));
      }

      return this.service.updateSection(formData.data, fileNames, files, req.user.id,  req.user.userName);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Permissions('Sports_Layout:Edit')
  @Patch('section/:id/:sectionId')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('layout section') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('layout section'),
    type: StringResponseDto,
  })
  async statusUpdateSection(@Request() req: AuthRequest, @Param(ValidationPipe) params: SportLayoutSectionParamsDto) {
    const { id, sectionId } = params;
    return await this.service.StatusupdateSection(id, sectionId, req.user.id,  req.user.userName);
  }

  @Permissions('Sports_Layout:Edit')
  @Delete('section/:id/:sectionId')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('layout section') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('layout section'),
    type: StringResponseDto,
  })
  async deleteSection(@Request() req: AuthRequest, @Param(ValidationPipe) params: SportLayoutSectionParamsDto) {
    const { id, sectionId } = params;
    return await this.service.deleteSection(id, sectionId, req.user.id,  req.user.userName);
  }
}