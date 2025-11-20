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
import { ApiObjectResponse, ApiPaginatedResponse, Auth } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsMongoIdDto, ListRequestDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';

import { HomeLayoutService } from '../service';
import {
  HeroSlideRequestDto,
  CreateHomeLayoutRequestDto,
  UpdateHomeLayoutRequestDto,
  AboutSectionDto,
  PhotoSectionDto,
  VideoSectionDto,
  UpdateHomeSectionParamsDto,
  HomeLayoutResponseDto,
  RucMovementDto,
  NewsEventsDto,
  RucMovementSectionDto
} from '../dto';
import { FilesInterceptor } from '@nest-lab/fastify-multer';
import { HomeSectionType } from 'src/common/schemas/home-layout.schema';
import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { extractValidationMessages } from 'src/utils';

type AddRequestDto =
	| HeroSlideRequestDto;

@Auth()
@Controller('admin/home-layout')
export class HomeLayoutController {
  constructor(private readonly service: HomeLayoutService) {}

  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Home Layout') })
  @ApiPaginatedResponse(HomeLayoutResponseDto, MSG.COMMON.FETCH_ALL('Home Layout'))
  getAll(@Request() req: AuthRequest) {
    return this.service.getAll();
  }

  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Home Layout') })
  @ApiObjectResponse(HomeLayoutResponseDto, MSG.COMMON.FETCH_ONE('Home Layout'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.service.findOne(id);
  }

  // @Get('list')
  // @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Home Layout') })
  // @ApiPaginatedResponse(HomeLayoutResponseDto, MSG.COMMON.FETCH_PAGINATED('Home Layout'))
  // getPaginated(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: ListRequestDto) {
  //   return this.service.getPaginated(listRequestDto);
  // }


  @Post()
	@ApiOperation({ summary: TITLE.COMMON.UPDATE('layout') })
	@ApiResponse({
		status: 200,
		description: MSG.COMMON.UPDATE('Segment images'),
		type: StringResponseDto
	})
  createlayoutout(@Request() req: AuthRequest, @Body(ValidationPipe) createLayoutRequestDto: CreateHomeLayoutRequestDto) {
    return this.service.createLayout(createLayoutRequestDto, req.user.id);
  }

  @Put()
	@ApiOperation({ summary: TITLE.COMMON.UPDATE('layout') })
	@ApiResponse({
		status: 200,
		description: MSG.COMMON.UPDATE('Segment images'),
		type: StringResponseDto
	})
  updateLayout(@Request() req: AuthRequest, @Body(ValidationPipe) updateLayoutRequestDto: UpdateHomeLayoutRequestDto) {
    return this.service.updateLayout(updateLayoutRequestDto, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('layout'),
    type: StringResponseDto,
  })
  async statusUpdateLayout(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.service.StatusUpdateLayout(id, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('layout'),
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
	@ApiOperation({ summary: TITLE.COMMON.UPDATE('layout') })
	@ApiResponse({
		status: 200,
		description: MSG.COMMON.UPDATE('Segment images'),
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

      if([HomeSectionType.HERO, HomeSectionType.NEWSEVENTS, HomeSectionType.ABOUT, HomeSectionType.PHOTO_GALLERY, HomeSectionType.VIDEO_GALLERY].includes(type)){
        if(formData.fileNames && typeof formData.fileNames === 'string') {
          fileNames = JSON.parse(formData.fileNames);
        }
        if(fileNames.length != files.length) {
          throw new BadRequestException(MSG.ERROR.FILE_MISMATCH);
        }
      }

			if (!type) throw new BadRequestException('Segment type is required');

			const dtoMap = {
					[HomeSectionType.HERO]: HeroSlideRequestDto,
        [HomeSectionType.ABOUT]: AboutSectionDto,
        [HomeSectionType.RucMOVEMENT]: RucMovementSectionDto,
        [HomeSectionType.NEWSEVENTS]: NewsEventsDto,
        [HomeSectionType.PHOTO_GALLERY]: PhotoSectionDto,
        [HomeSectionType.VIDEO_GALLERY]: VideoSectionDto,
			};

			const SelectedDto = dtoMap[type];
			const validatedDto: AddRequestDto = plainToInstance(SelectedDto, formData.data as object, { enableCircularCheck: true });

			const errors = await validate(validatedDto);
			if(errors.length) {
				const messageList = extractValidationMessages(errors);
				throw new BadRequestException(messageList.join(', '));
			}
			
			formData.data.id = req.user.id;
			return this.service.createSection(formData.data, fileNames, files, req.user.id);
		} catch (error) {
      throw new BadRequestException(error.message);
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
	@ApiOperation({ summary: TITLE.COMMON.UPDATE('layout') })
	@ApiResponse({
		status: 200,
		description: MSG.COMMON.UPDATE('Segment images'),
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

      if([HomeSectionType.HERO, HomeSectionType.ABOUT, HomeSectionType.NEWSEVENTS, HomeSectionType.PHOTO_GALLERY, HomeSectionType.VIDEO_GALLERY].includes(type)){
        if(formData.fileNames && typeof formData.fileNames === 'string') {
          fileNames = JSON.parse(formData.fileNames);
        }
        if(fileNames.length != files.length) {
          throw new BadRequestException(MSG.ERROR.FILE_MISMATCH);
        }
      }

			if (!type) throw new BadRequestException('Segment type is required');

			const dtoMap = {
				[HomeSectionType.HERO]: HeroSlideRequestDto,
        [HomeSectionType.ABOUT]: AboutSectionDto,
        [HomeSectionType.RucMOVEMENT]: RucMovementSectionDto,
        [HomeSectionType.NEWSEVENTS]: NewsEventsDto,
        [HomeSectionType.PHOTO_GALLERY]: PhotoSectionDto,
        [HomeSectionType.VIDEO_GALLERY]: VideoSectionDto,
			};

			const SelectedDto = dtoMap[type];
			const validatedDto: AddRequestDto = plainToInstance(SelectedDto, formData.data as object, { enableCircularCheck: true });

			const errors = await validate(validatedDto);
			if(errors.length) {
				const messageList = extractValidationMessages(errors);
				throw new BadRequestException(messageList.join(', '));
			}
			
			formData.data.id = req.user.id;
			return this.service.updateSection(formData.data, fileNames, files, req.user.id);
		} catch (error) {
      throw new BadRequestException(error.message);
    }
	}


  @Patch('section/:id/:sectionId')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('layout'),
    type: StringResponseDto,
  })
  async statusUpdateSection(@Request() req: AuthRequest, @Param(ValidationPipe) params: UpdateHomeSectionParamsDto) {
    const { id, sectionId } = params;
    return await this.service.StatusupdateSection(id, sectionId, req.user.id);
  }

  @Delete('section/:id/:sectionId')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('layout') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('layout'),
    type: StringResponseDto,
  })
  async deleteSection(@Request() req: AuthRequest, @Param(ValidationPipe) params: UpdateHomeSectionParamsDto) {
    const { id, sectionId } = params;
    return await this.service.deleteSection(id, sectionId, req.user.id);
  }

}

