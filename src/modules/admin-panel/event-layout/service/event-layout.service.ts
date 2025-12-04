import {
  Injectable,
  HttpException,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  ObjectResponseDto,
  StringResponseDto,
  PaginatedResponseDto,
  ListRequestDto,
  ArrayResponseDto,
} from 'src/common/dtos';
import { ACTIVITY, MSG } from 'src/common/constants';
import { getPaginationMetadata } from 'src/utils';

import {
  EventLayoutResponseDto,
  UpdateEventLayoutRequestDto,
  CreateEventLayoutRequestDto
} from '../dto';
import { EventLayoutRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { EventSectionType } from 'src/common/schemas/events-layout.schema';
import { ActivityLogService } from 'src/modules/common/activity-log/service';

@Injectable()
export class EventLayoutService {
  constructor(
    private readonly eventLayoutRepository: EventLayoutRepository,
    private readonly fileUploadService: FileUploadService,
    private readonly activityLogService: ActivityLogService
  ) { }


  async createLayout(createDto: CreateEventLayoutRequestDto, userId): Promise<StringResponseDto>{
    try {
      const { eventId, slugName } = createDto;

      if (!slugName) {
        throw new BadRequestException(MSG.ERROR.INVALID('Slug name'));
      }

      const event = await this.eventLayoutRepository.findEvent(eventId);
      if(!event) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));

      const eventLayout = await this.eventLayoutRepository.findOneBySlug(eventId, slugName);
      if(eventLayout) throw new ConflictException(MSG.ERROR.CONFLICT('Event Layout'));

      const result = await this.eventLayoutRepository.createOrUpdate(createDto);
      if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT_LAYOUT.CREATE.action,
        ACTIVITY.EVENT_LAYOUT.CREATE.description,
      );

      return { message: MSG.COMMON.CREATE('Event Layout')};

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async updateLayout(createDto: UpdateEventLayoutRequestDto, userId): Promise<StringResponseDto>{
    try {
      const { eventId, slugName, _id } = createDto;

      if (!slugName) {
        throw new BadRequestException(MSG.ERROR.INVALID('Slug name'));
      }

      const event = await this.eventLayoutRepository.findEvent(eventId);
      if(!event) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));

      const eventLayout = await this.eventLayoutRepository.findOneBySlug(eventId, slugName, _id);
      if(eventLayout) throw new ConflictException(MSG.ERROR.CONFLICT('Event Layout'));

      const result = await this.eventLayoutRepository.createOrUpdate(createDto);
      if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.EVENT_LAYOUT.UPDATE.action,
  ACTIVITY.EVENT_LAYOUT.UPDATE.description,
);

      return { message: MSG.COMMON.UPDATE('Event Layout')};

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async StatusUpdateLayout(id, userId): Promise<StringResponseDto>{
    try {

      const eventLayout = await this.eventLayoutRepository.findOneById(id);
      if(!eventLayout) throw new ConflictException(MSG.ERROR.CONFLICT('Event Layout'));

      const result = await this.eventLayoutRepository.statusUpdate(id, !eventLayout.isActive);
      if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
        userId,
        eventLayout.isActive ? ACTIVITY.EVENT_LAYOUT.STATUS_CHANGE_INACTIVE.action : ACTIVITY.EVENT_LAYOUT.STATUS_CHANGE_ACTIVE.action,
        eventLayout.isActive ? ACTIVITY.EVENT_LAYOUT.STATUS_CHANGE_INACTIVE.description : ACTIVITY.EVENT_LAYOUT.STATUS_CHANGE_ACTIVE.description,
      );

      return { message: MSG.COMMON.STATUS_UPDATE('Event Layout Status')};

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteLayout(id: string, userId): Promise<StringResponseDto> {
    try {
      const result = await this.eventLayoutRepository.delete(id);
      if (!result) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Event Layout'));
      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT_LAYOUT.DELETE.action,
       ACTIVITY.EVENT_LAYOUT.DELETE.description,
      );
      return { message: MSG.COMMON.DELETE('Event Layout') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  
  async getAll(): Promise<ArrayResponseDto<EventLayoutResponseDto>> {
    try {
      const eventLayout = await this.eventLayoutRepository.getAll();
      if (!eventLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));
      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ONE('Event Layout'),
        plainToInstance(EventLayoutResponseDto, eventLayout),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async findOne(id: string): Promise<ObjectResponseDto<EventLayoutResponseDto>> {
    try {
      const eventLayout = await this.eventLayoutRepository.findOneById(id);
      if (!eventLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Event Layout'),
        plainToInstance(EventLayoutResponseDto, eventLayout),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async createSection(formData: any, fileNames: string[], files: Express.Multer.File[], userId): Promise<StringResponseDto> {
    try {
      const { type, heroImages, eventId, rank, layoutId } = formData;
      
      const event = await this.eventLayoutRepository.findEvent(eventId);
      if(!event) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));

      const eventLayout: any = await this.eventLayoutRepository.findOne(eventId, layoutId);
      if(!eventLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));
      
      let sectionList = eventLayout?.sectionList ?? [];

      // if(sectionList.some((el)=> el.type==type))
      //   throw new ConflictException(MSG.ERROR.CONFLICT('Event Layout Type'));

      if(rank > sectionList.length+1)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));

      if(files.length){
        formData = await this.imageUpdate(`uploads/layouts/${eventId}/${layoutId}`, files, fileNames, formData);
      }

      sectionList.forEach((el)=>{
        if (rank <= el.rank) el.rank++;
      })
      sectionList.push(formData);
      console.log(eventId, eventLayout._id, sectionList)
      const result = await this.eventLayoutRepository.updateSectionList(eventId, eventLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.EVENT_LAYOUT_SECTION.CREATE.action,
 ACTIVITY.EVENT_LAYOUT_SECTION.CREATE.description,
);
      
      return { message: MSG.COMMON.CREATE(`Event Layout ${type}`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async updateSection(formData: any, fileNames: string[], files: Express.Multer.File[], userId): Promise<StringResponseDto> {
    try {
      const { type, eventId, rank, layoutId } = formData;
      
      const event = await this.eventLayoutRepository.findEvent(eventId);
      if(!event) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));

      const eventLayout: any = await this.eventLayoutRepository.findOne(eventId, layoutId);
      if(!eventLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));
      
      let sectionList = eventLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el)=> el.type==type)
      if(typeIndex==-1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Event Layout Type'));

      if(rank > sectionList.length+1)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));

      if(files.length){
        formData = await this.imageUpdate(`uploads/layouts/${eventId}`, files, fileNames, formData);
      }
      const prevRank = sectionList[typeIndex].rank
            if(prevRank < rank) {
        // dec rank
        sectionList.forEach((el: any) => {
          if(prevRank < el.rank && rank >= el.rank) el.rank--;
        });
      }
      else if(prevRank > rank) {
        // inc rank
        sectionList.forEach((el: any) => {
          if(prevRank > el.rank && rank <= el.rank) el.rank++;
        });
      }
      Object.assign(sectionList[typeIndex], formData);

      const result = await this.eventLayoutRepository.updateSectionList(eventId, eventLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.EVENT_LAYOUT_SECTION.UPDATE.action,
 ACTIVITY.EVENT_LAYOUT_SECTION.UPDATE.description,
);
      
      return { message: MSG.COMMON.UPDATE(`Event Layout ${type}`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async StatusupdateSection(id: string, sectionId: string, userId): Promise<StringResponseDto> {
    try {

      const eventLayout: any = await this.eventLayoutRepository.findOneById(id);
      if(!eventLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));
      
      let sectionList = eventLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el)=> el._id.toString()==sectionId)
      if(typeIndex==-1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Event Layout Type'));

      sectionList[typeIndex].isActive = !sectionList[typeIndex].isActive;

      const result = await this.eventLayoutRepository.updateSectionList(eventLayout.eventId, eventLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

        await this.activityLogService.logActivity(
        userId,
        sectionList[typeIndex].isActive ? ACTIVITY.EVENT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.action : ACTIVITY.EVENT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.action,
       sectionList[typeIndex].isActive ? ACTIVITY.EVENT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.description : ACTIVITY.EVENT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.description,
      );
      
      return { message: MSG.COMMON.STATUS_UPDATE(`Event Layout`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteSection(id: string, sectionId: string, userId): Promise<StringResponseDto> {
    try {

      const eventLayout: any = await this.eventLayoutRepository.findOneById(id);
      if(!eventLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));
      
      let sectionList = eventLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el)=> el._id.toString()==sectionId)
      if(typeIndex==-1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Event Layout Type'));

      const deletedRank = sectionList[typeIndex].rank;
      sectionList.splice(typeIndex, 1);

      sectionList.forEach(el => {
        if (el.rank > deletedRank) {
          el.rank--;
        }
      });

      const result = await this.eventLayoutRepository.updateSectionList(eventLayout.eventId, eventLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.EVENT_LAYOUT_SECTION.DELETE.action,
 ACTIVITY.EVENT_LAYOUT_SECTION.DELETE.description,
);
      
      return { message: MSG.COMMON.DELETE(`Event Layout`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

    async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<PaginatedResponseDto<EventLayoutResponseDto>> {
    try {
      const result = await this.eventLayoutRepository.getPaginated(listRequestDto);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));
      const dataList = plainToInstance(EventLayoutResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('Event Layout'), dataList, metaData);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }



  async imageUpdate(rootPath, files, fileNames, formData){
    const { type, heroImages, eventDetails, sponsorsDetails, photos, videos, ctaBand } = formData;
    let imageList: any = []
    if(type==EventSectionType.VIDEO_GALLERY){
      imageList = await this.fileUploadService.saveVideosLocally(rootPath, files, fileNames);
    } else {
      imageList = await this.fileUploadService.saveFilesLocally(rootPath, files, fileNames);
    }
        if(type==EventSectionType.HERO){
          heroImages.forEach((el)=>{
            const desktopImage = imageList.find((iml)=> iml.name==el.desktopImageName);
            if(desktopImage) el.desktopImage = desktopImage.url;
            const mobileImage = imageList.find((iml)=> iml.name==el.mobileImageName);
            if(mobileImage) el.mobileImage = mobileImage.url;
          })
        } else if(type==EventSectionType.EVENT_DETAILS){
          const Image = imageList.find((iml)=> iml.name==eventDetails.imageName);
          if(Image) eventDetails.imageUrl = Image.url;
        }
        else if(type==EventSectionType.SPONSORS){
          const Image = imageList.find((iml)=> iml.name==sponsorsDetails.logoName);
          if(Image) sponsorsDetails.logoUrl = Image.url;
        }else if(type==EventSectionType.PHOTO_GALLERY){
          photos.forEach((el)=>{
            const desktopImage = imageList.find((iml)=> iml.name==el.imageName);
            if(desktopImage) el.imageUrl = desktopImage.url;
          })
        }else if(type==EventSectionType.VIDEO_GALLERY){
          videos.forEach((el)=>{
            const desktopImage = imageList.find((iml)=> iml.name==el.videoName);
            if(desktopImage) {el.videoUrl = desktopImage.url; el.thumbnailUrl = desktopImage.path;}
          })
        }else if(type==EventSectionType.CTA_BAND){
          const Image = imageList.find((iml)=> iml.name==ctaBand.backgroundImageName);
          if(Image) ctaBand.backgroundImage = Image.url;
        }

        return formData
  }
}
