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
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsMongoIdDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';

import { EventLayoutService } from '../service';
import {
  EventLayoutResponseDto,
  HeroSlideRequestDto,
  CreateEventLayoutRequestDto,
  UpdateEventLayoutRequestDto,
  PhotoSectionDto,
  VideoSectionDto,
  CtaBandSectionDto,
  UpdateEventSectionParamsDto,
  EventDetailsSectionDto,
  SponsorDetailsSectionDto
} from '../dto';
import { FilesInterceptor } from '@nest-lab/fastify-multer';
import { EventSectionType } from 'src/common/schemas/events-layout.schema';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { extractValidationMessages } from 'src/utils';

type AddRequestDto =
	| HeroSlideRequestDto;

@Auth()
@Controller('admin/event-layout')
export class EventLayoutController {
  constructor(private readonly service: EventLayoutService) {}

  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Event Layout') })
  @ApiPaginatedResponse(EventLayoutResponseDto, MSG.COMMON.FETCH_ALL('Event Layout'))
  getAll(@Request() req: AuthRequest) {
    return this.service.getAll();
  }

  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Event Layout') })
  @ApiObjectResponse(EventLayoutResponseDto, MSG.COMMON.FETCH_ONE('Event Layout'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.findOne(id);
  }

  // @Get('list')
  // @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Event Layout') })
  // @ApiPaginatedResponse(EventLayoutResponseDto, MSG.COMMON.FETCH_PAGINATED('Event Layout'))
  // getPaginated(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: ListRequestDto) {
  //   return this.service.getPaginated(listRequestDto);
  // }


  @Post()
	@ApiOperation({ summary: TITLE.COMMON.UPDATE('Event Layout') })
	@ApiResponse({
		status: 200,
		description: MSG.COMMON.UPDATE('Event Layout'),
		type: StringResponseDto
	})
  createlayoutout(@Request() req: AuthRequest, @Body(ValidationPipe) createLayoutRequestDto: CreateEventLayoutRequestDto) {
    return this.service.createLayout(createLayoutRequestDto, req.user.id);
  }

  @Put()
	@ApiOperation({ summary: TITLE.COMMON.UPDATE('Event Layout') })
	@ApiResponse({
		status: 200,
		description: MSG.COMMON.UPDATE('Event Layout'),
		type: StringResponseDto
	})
  updateLayout(@Request() req: AuthRequest, @Body(ValidationPipe) updateLayoutRequestDto: UpdateEventLayoutRequestDto) {
    return this.service.updateLayout(updateLayoutRequestDto, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Event Layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Event Layout'),
    type: StringResponseDto,
  })
  async statusUpdateLayout(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.StatusUpdateLayout(id, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Event Layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Event Layout'),
    type: StringResponseDto,
  })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.deleteLayout(id, req.user.id);
  }



	@Post('section')
  @ApiConsumes('multipart/form-data')
   @ApiBody({
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'string',
          description: 'JSON stringified video gallery layout object',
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
          description: 'Uploaded video files (mp4)'
        }
      }
    }
  })
	@ApiOperation({ summary: TITLE.COMMON.UPDATE('Event Layout') })
	@ApiResponse({
		status: 200,
		description: MSG.COMMON.UPDATE('Event Layout'),
		type: StringResponseDto
	})
	@UseInterceptors(FilesInterceptor('files'))
	async createSection(@Request() req: AuthRequest, @Body() formData: any, @UploadedFiles() files: Express.Multer.File[]) {
		try {
			if(!formData.data && typeof formData.data != 'string') {
        throw new BadRequestException(MSG.ERROR.INVALID('request'));
      }
      formData.data = JSON.parse(formData.data);
      const { type } = formData.data;
      let fileNames = [];

      if([EventSectionType.HERO, EventSectionType.EVENT_DETAILS, EventSectionType.CTA_BAND, EventSectionType.SPONSORS, EventSectionType.PHOTO_GALLERY, EventSectionType.VIDEO_GALLERY].includes(type)){
        if(formData.fileNames && typeof formData.fileNames === 'string') {
          fileNames = JSON.parse(formData.fileNames);
        }
        if(fileNames.length != files.length) {
          throw new BadRequestException(MSG.ERROR.FILE_MISMATCH);
        }
      }

			if (!type) throw new BadRequestException('Segment type is required');

			const dtoMap = {
				[EventSectionType.HERO]: HeroSlideRequestDto,
        [EventSectionType.EVENT_DETAILS]: EventDetailsSectionDto,
        [EventSectionType.SPONSORS]: SponsorDetailsSectionDto,
        [EventSectionType.PHOTO_GALLERY]: PhotoSectionDto,
        [EventSectionType.VIDEO_GALLERY]: VideoSectionDto,
        [EventSectionType.CTA_BAND]: CtaBandSectionDto
			};

			const SelectedDto = dtoMap[type];
			const validatedDto: AddRequestDto = plainToInstance(SelectedDto, formData.data as object, { enableCircularCheck: true });

			const errors = await validate(validatedDto);
			if(errors.length) {
				const messageList = extractValidationMessages(errors);
        if (!messageList.length) throw new BadRequestException(messageList.join(', '));
        throw new InternalServerErrorException('Internal server error');
			}
			
			formData.data.id = req.user.id;
			return this.service.createSection(formData.data, fileNames, files, req.user.id);
		} catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
	}
  
  @Put('section')
  @ApiConsumes('multipart/form-data')
   @ApiBody({
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'string',
          description: 'JSON stringified video gallery layout object',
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
          description: 'Uploaded video files (mp4)'
        }
      }
    }
  })
	@ApiOperation({ summary: TITLE.COMMON.UPDATE('Event Layout') })
	@ApiResponse({
		status: 200,
		description: MSG.COMMON.UPDATE('Event Layout'),
		type: StringResponseDto
	})
	@UseInterceptors(FilesInterceptor('files'))
	async updateSection(@Request() req: AuthRequest, @Body() formData: any, @UploadedFiles() files: Express.Multer.File[]) {
		try {
			if(!formData.data && typeof formData.data != 'string') {
        throw new BadRequestException(MSG.ERROR.INVALID('request'));
      }
      formData.data = JSON.parse(formData.data);
      const { type } = formData.data;
      let fileNames = [];

      if([EventSectionType.HERO, EventSectionType.EVENT_DETAILS, EventSectionType.CTA_BAND, EventSectionType.SPONSORS, EventSectionType.PHOTO_GALLERY, EventSectionType.VIDEO_GALLERY].includes(type)){
        if(formData.fileNames && typeof formData.fileNames === 'string') {
          fileNames = JSON.parse(formData.fileNames);
        }
        if(fileNames.length != files.length) {
          throw new BadRequestException(MSG.ERROR.FILE_MISMATCH);
        }
      }

			if (!type) throw new BadRequestException('Segment type is required');

			const dtoMap = {
				[EventSectionType.HERO]: HeroSlideRequestDto,
        [EventSectionType.EVENT_DETAILS]: EventDetailsSectionDto,
        [EventSectionType.SPONSORS]: SponsorDetailsSectionDto,
        [EventSectionType.PHOTO_GALLERY]: PhotoSectionDto,
        [EventSectionType.VIDEO_GALLERY]: VideoSectionDto,
        [EventSectionType.CTA_BAND]: CtaBandSectionDto
			};

			const SelectedDto = dtoMap[type];
			const validatedDto: AddRequestDto = plainToInstance(SelectedDto, formData.data as object, { enableCircularCheck: true });

			const errors = await validate(validatedDto);
			if(errors.length) {
				const messageList = extractValidationMessages(errors);
        if (!messageList.length) throw new BadRequestException(messageList.join(', '));
        throw new InternalServerErrorException('Internal server error');
			}
			
			formData.data.id = req.user.id;
			return this.service.updateSection(formData.data, fileNames, files, req.user.id);
		} catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
	}


  @Patch('section/:id/:sectionId')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Event Layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Event Layout'),
    type: StringResponseDto,
  })
  async statusUpdateSection(@Request() req: AuthRequest, @Param(ValidationPipe) params: UpdateEventSectionParamsDto) {
    const { id, sectionId } = params;
    return await this.service.StatusupdateSection(id, sectionId, req.user.id);
  }

  @Delete('section/:id/:sectionId')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Event Layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Event Layout'),
    type: StringResponseDto,
  })
  async deleteSection(@Request() req: AuthRequest, @Param(ValidationPipe) params: UpdateEventSectionParamsDto) {
    const { id, sectionId } = params;
    return await this.service.deleteSection(id, sectionId, req.user.id);
  }

}

