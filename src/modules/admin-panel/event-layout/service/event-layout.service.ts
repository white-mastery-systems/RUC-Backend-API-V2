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
import { ACTIVITY, MSG, NOTIFICATION_TEXT } from 'src/common/constants';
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
import { AdminSSEService } from 'src/modules/common/sse/service';

@Injectable()
export class EventLayoutService {
  constructor(
    private readonly eventLayoutRepository: EventLayoutRepository,
    private readonly fileUploadService: FileUploadService,
    private readonly activityLogService: ActivityLogService,
    private readonly adminSSEService: AdminSSEService
  ) {}

  /* -------------------------------------------------------------------------- */
  /*                                 LAYOUT CRUD                                */
  /* -------------------------------------------------------------------------- */

  async createLayout(createDto: CreateEventLayoutRequestDto, userId, userName, files): Promise<StringResponseDto> {
    try {
      const { eventId, slugName, name } = createDto;

      if (!slugName) {
        throw new BadRequestException(MSG.ERROR.INVALID('Slug name'));
      }

      const event = await this.eventLayoutRepository.findEvent(eventId);
      if (!event) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));

      const existing = await this.eventLayoutRepository.findOneBySlug(eventId, slugName);
      if (existing) throw new ConflictException(MSG.ERROR.CONFLICT('Event Layout'));

      if(files.length){
        const rootPath = `uploads/layout/event`;
        const fileList = await this.fileUploadService.saveFilesLocally(
          rootPath,
          files,
          ['eventLogo'],
        );
        createDto.logo = fileList[0].url
      }

      const result = await this.eventLayoutRepository.createOrUpdate(createDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

       this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT_LAYOUT.CREATE.action,
        ACTIVITY.EVENT_LAYOUT.CREATE.description
      );

          this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT_LAYOUT.CREATE(userName, name ?? slugName)}, 'events_Layout'
          );
      return { message: MSG.COMMON.CREATE('Event Layout') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async updateLayout(createDto: UpdateEventLayoutRequestDto, userId, userName, files): Promise<StringResponseDto> {
    try {
      const { eventId, slugName, _id, name } = createDto;

      if (!slugName) throw new BadRequestException(MSG.ERROR.INVALID('Slug name'));

      const event = await this.eventLayoutRepository.findEvent(eventId);
      if (!event) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));

      const existing = await this.eventLayoutRepository.findOneBySlug(eventId, slugName, _id);
      if (existing) throw new ConflictException(MSG.ERROR.CONFLICT('Event Layout'));

      if(files.length){
        const rootPath = `uploads/layout/event`;
        const fileList = await this.fileUploadService.saveFilesLocally(
          rootPath,
          files,
          ['eventLogo'],
        );
        createDto.logo = fileList[0].url
      }

      const result = await this.eventLayoutRepository.createOrUpdate(createDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

      this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT_LAYOUT.UPDATE.action,
        ACTIVITY.EVENT_LAYOUT.UPDATE.description
      );

          this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT_LAYOUT.UPDATE(userName, name ?? slugName)}, 'events_Layout'
          );

      return { message: MSG.COMMON.UPDATE('Event Layout') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async StatusUpdateLayout(id: string, userId, userName): Promise<StringResponseDto> {
    try {
      const eventLayout = await this.eventLayoutRepository.findOneById(id);
      if (!eventLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));

      const result = await this.eventLayoutRepository.statusUpdate(id, !eventLayout.isActive);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
        userId,
        eventLayout.isActive
          ? ACTIVITY.EVENT_LAYOUT.STATUS_CHANGE_INACTIVE.action
          : ACTIVITY.EVENT_LAYOUT.STATUS_CHANGE_ACTIVE.action,
        eventLayout.isActive
          ? ACTIVITY.EVENT_LAYOUT.STATUS_CHANGE_INACTIVE.description
          : ACTIVITY.EVENT_LAYOUT.STATUS_CHANGE_ACTIVE.description
      );

          this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT_LAYOUT.UPDATE(userName, result.name ?? '')}, 'events_Layout'
          );

      return { message: MSG.COMMON.STATUS_UPDATE('Event Layout Status') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteLayout(id: string, userId, userName): Promise<StringResponseDto> {
    try {
      const result = await this.eventLayoutRepository.delete(id);
      if (!result) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT_LAYOUT.DELETE.action,
        ACTIVITY.EVENT_LAYOUT.DELETE.description
      );
          this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT_LAYOUT.UPDATE(userName, '')}, 'events_Layout'
          );
      return { message: MSG.COMMON.DELETE('Event Layout') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getAll(): Promise<ArrayResponseDto<EventLayoutResponseDto>> {
    try {
      const list = await this.eventLayoutRepository.getAll();
      if (!list) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));

      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ONE('Event Layout'),
        plainToInstance(EventLayoutResponseDto, list)
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async findOne(id: string): Promise<ObjectResponseDto<EventLayoutResponseDto>> {
    try {
      const layout = await this.eventLayoutRepository.findOneById(id);
      if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));

      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Event Layout'),
        plainToInstance(EventLayoutResponseDto, layout)
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                             SECTION CREATE/UPDATE                           */
  /* -------------------------------------------------------------------------- */

  async createSection(
    formData: any,
    fileNames: string[],
    files: Express.Multer.File[],
    userId, userName
  ): Promise<StringResponseDto> {
    try {
      const { eventId, layoutId, rank, type } = formData;

      const event = await this.eventLayoutRepository.findEvent(eventId);
      if (!event) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));

      const layout: any = await this.eventLayoutRepository.findOne(eventId, layoutId);
      if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));

      let sectionList = layout.sectionList ?? [];

      if (rank > sectionList.length + 1)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));

      if (files?.length) {
        formData = await this.processEventFileUploads(
          `uploads/layouts/${eventId}/${layoutId}`,
          files,
          fileNames,
          formData,
          type
        );
      }

      // Adjust ranks
      sectionList.forEach((el) => {
        if (rank <= el.rank) el.rank++;
      });

      sectionList.push(formData);

      const result = await this.eventLayoutRepository.updateSectionList(eventId, layout._id, sectionList);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT_LAYOUT_SECTION.CREATE.action,
        ACTIVITY.EVENT_LAYOUT_SECTION.CREATE.description
      );

        this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT_LAYOUT.UPDATE(userName, result.name ?? '')}, 'events_Layout'
          );

      return { message: MSG.COMMON.CREATE(`Event Layout ${type}`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async updateSection(
    formData: any,
    fileNames: string[],
    files: Express.Multer.File[],
    userId, userName
  ): Promise<StringResponseDto> {
    try {
      const { eventId, layoutId, rank, type } = formData;

      const event = await this.eventLayoutRepository.findEvent(eventId);
      if (!event) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));

      const layout: any = await this.eventLayoutRepository.findOne(eventId, layoutId);
      if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));

      let sectionList = layout.sectionList ?? [];

      const index = sectionList.findIndex((el) => el.type == type);
      if (index === -1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Event Section'));

      if (rank > sectionList.length + 1)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));

      if (files?.length) {
        formData = await this.processEventFileUploads(
          `uploads/layouts/${eventId}/${layoutId}`,
          files,
          fileNames,
          formData,
          type
        );
      }

      const prevRank = sectionList[index].rank;

      if (prevRank < rank) {
        sectionList.forEach((el: any) => {
          if (prevRank < el.rank && rank >= el.rank) el.rank--;
        });
      } else if (prevRank > rank) {
        sectionList.forEach((el: any) => {
          if (prevRank > el.rank && rank <= el.rank) el.rank++;
        });
      }

      Object.assign(sectionList[index], formData);

      const result = await this.eventLayoutRepository.updateSectionList(eventId, layout._id, sectionList);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('Event Layout'));

       this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT_LAYOUT_SECTION.UPDATE.action,
        ACTIVITY.EVENT_LAYOUT_SECTION.UPDATE.description
      );

          this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT_LAYOUT.UPDATE(userName, result.name ?? '')}, 'events_Layout'
          );

      return { message: MSG.COMMON.UPDATE(`Event Layout ${type}`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                              SECTION STATUS / DELETE                       */
  /* -------------------------------------------------------------------------- */

  async StatusupdateSection(id: string, sectionId: string, userId, userName): Promise<StringResponseDto> {
    try {
      const layout: any = await this.eventLayoutRepository.findOneById(id);
      if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));

      let sectionList = layout.sectionList ?? [];

      const index = sectionList.findIndex((el) => el._id.toString() === sectionId);
      if (index === -1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Event Section'));

      sectionList[index].isActive = !sectionList[index].isActive;

      const result = await this.eventLayoutRepository.updateSectionList(layout.eventId, layout._id, sectionList);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
        userId,
        sectionList[index].isActive
          ? ACTIVITY.EVENT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.action
          : ACTIVITY.EVENT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.action,
        sectionList[index].isActive
          ? ACTIVITY.EVENT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.description
          : ACTIVITY.EVENT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.description
      );

      this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT_LAYOUT.UPDATE(userName, result.name ?? '')}, 'events_Layout'
          );

      return { message: MSG.COMMON.STATUS_UPDATE('Event Layout Section') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteSection(id: string, sectionId: string, userId, userName): Promise<StringResponseDto> {
    try {
      const layout: any = await this.eventLayoutRepository.findOneById(id);
      if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));

      let sectionList = layout.sectionList ?? [];

      const index = sectionList.findIndex((el) => el._id.toString() === sectionId);
      if (index === -1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Event Section'));

      const deletedRank = sectionList[index].rank;
      sectionList.splice(index, 1);

      sectionList.forEach((el) => {
        if (el.rank > deletedRank) el.rank--;
      });

      const result = await this.eventLayoutRepository.updateSectionList(layout.eventId, layout._id, sectionList);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.DELETE_ERROR('Event Layout'));

      this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT_LAYOUT_SECTION.DELETE.action,
        ACTIVITY.EVENT_LAYOUT_SECTION.DELETE.description
      );

      this.adminSSEService.notifyUser(
        userId,
        { message:NOTIFICATION_TEXT.EVENT_LAYOUT.UPDATE(userName, result.name ?? '')}, 'events_Layout'
      );


      return { message: MSG.COMMON.DELETE('Event Layout Section') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                       IMAGE PROCESSING (SPORTS-STYLE)                      */
  /* -------------------------------------------------------------------------- */

  private async processEventFileUploads(
    rootPath: string,
    files: Express.Multer.File[],
    fileNames: string[],
    formData: any,
    type: EventSectionType
  ): Promise<any> {
    const { heroImages, eventDetails, sponsorsDetails, photos, videos, ctaBand } = formData;

    // map fileName -> file
    const fileMap = new Map<string, Express.Multer.File>();
    fileNames.forEach((name, index) => {
      if (files[index]) fileMap.set(name, files[index]);
    });

    /* ------------------------------ HERO SECTION ------------------------------ */
    if (type === EventSectionType.HERO && Array.isArray(heroImages) && heroImages.length) {
      const desktopFiles: Express.Multer.File[] = [];
      const desktopNames: string[] = [];
      const mobileFiles: Express.Multer.File[] = [];
      const mobileNames: string[] = [];

      heroImages.forEach((el: any, i: number) => {
        if (el.desktopImage && fileMap.has(el.desktopImage)) {
          const f = fileMap.get(el.desktopImage);
          if (f) {
            desktopFiles.push(f);
            desktopNames.push(`desktopImage_${i + 1}`);
          }
        }
        if (el.mobileImage && fileMap.has(el.mobileImage)) {
          const f = fileMap.get(el.mobileImage);
          if (f) {
            mobileFiles.push(f);
            mobileNames.push(`mobileImage_${i + 1}`);
          }
        }
      });

      const [desktopList, mobileList] = await Promise.all([
        desktopFiles.length ? this.fileUploadService.saveFilesLocally(rootPath, desktopFiles, desktopNames) : Promise.resolve([]),
        mobileFiles.length ? this.fileUploadService.saveFilesLocally(rootPath, mobileFiles, mobileNames) : Promise.resolve([]),
      ]);

      let dIndex = 0;
      let mIndex = 0;
      heroImages.forEach((el: any) => {
        if (el.desktopImage && fileMap.has(el.desktopImage) && desktopList[dIndex]) {
          el.desktopImage = desktopList[dIndex].url;
          dIndex++;
        }
        if (el.mobileImage && fileMap.has(el.mobileImage) && mobileList[mIndex]) {
          el.mobileImage = mobileList[mIndex].url;
          mIndex++;
        }
      });

      formData.heroImages = heroImages;
      return formData;
    }

    /* ------------------------- EVENT DETAILS (ONE IMAGE) ------------------------- */
    if (type === EventSectionType.EVENT_DETAILS && eventDetails) {
      if (eventDetails.imageUrl && fileMap.has(eventDetails.imageUrl)) {
        const file = fileMap.get(eventDetails.imageUrl);
        if (file) {
          const uploaded = await this.fileUploadService.saveFilesLocally(rootPath, [file], ['eventDetailsImage']);
          if (uploaded[0]) eventDetails.imageUrl = uploaded[0].url;
        }
      }
      formData.eventDetails = eventDetails;
      return formData;
    }

    /* ------------------------- SPONSORS (ONE LOGO) ------------------------- */
    if (type === EventSectionType.SPONSORS && sponsorsDetails) {
      if (sponsorsDetails.logoUrl && fileMap.has(sponsorsDetails.logoUrl)) {
        const file = fileMap.get(sponsorsDetails.logoUrl);
        if (file) {
          const uploaded = await this.fileUploadService.saveFilesLocally(rootPath, [file], ['sponsorLogo']);
          if (uploaded[0]) sponsorsDetails.logoUrl = uploaded[0].url;
        }
      }
      formData.sponsorsDetails = sponsorsDetails;
      return formData;
    }

    /* ---------------------------- PHOTO GALLERY ---------------------------- */
    if (type === EventSectionType.PHOTO_GALLERY && Array.isArray(photos) && photos.length) {
      const photoFiles: Express.Multer.File[] = [];
      const photoNames: string[] = [];

      photos.forEach((el: any, i: number) => {
        if (el.imageUrl && fileMap.has(el.imageUrl)) {
          const f = fileMap.get(el.imageUrl);
          if (f) {
            photoFiles.push(f);
            photoNames.push(`photo_${i + 1}`);
          }
        }
      });

      const uploaded = photoFiles.length ? await this.fileUploadService.saveFilesLocally(rootPath, photoFiles, photoNames) : [];

      let pIdx = 0;
      photos.forEach((el: any) => {
        if (el.imageUrl && fileMap.has(el.imageUrl) && uploaded[pIdx]) {
          el.imageUrl = uploaded[pIdx].url;
          pIdx++;
        }
      });

      formData.photos = photos;
      return formData;
    }

    /* ---------------------------- VIDEO GALLERY ---------------------------- */
    if (type === EventSectionType.VIDEO_GALLERY && Array.isArray(videos) && videos.length) {
      const videoFiles: Express.Multer.File[] = [];
      const videoNames: string[] = [];

      videos.forEach((el: any, i: number) => {
        if (el.videoUrl && fileMap.has(el.videoUrl)) {
          const f = fileMap.get(el.videoUrl);
          if (f) {
            videoFiles.push(f);
            videoNames.push(`video_${i + 1}`);
          }
        }
      });

      const uploaded = videoFiles.length ? await this.fileUploadService.saveVideosLocally(rootPath, videoFiles, videoNames) : [];

      let vIdx = 0;
      videos.forEach((el: any) => {
        if (el.videoUrl && fileMap.has(el.videoUrl) && uploaded[vIdx]) {
          el.videoUrl = uploaded[vIdx].url;
          el.thumbnailUrl = uploaded[vIdx].path; // thumbnail path from saveVideosLocally
          vIdx++;
        }
      });

      formData.videos = videos;
      return formData;
    }

    /* ----------------------------- CTA BAND ----------------------------- */
    if (type === EventSectionType.CTA_BAND && ctaBand) {
      if (ctaBand.backgroundImage && fileMap.has(ctaBand.backgroundImage)) {
        const file = fileMap.get(ctaBand.backgroundImage);
        if (file) {
          const uploaded = await this.fileUploadService.saveFilesLocally(rootPath, [file], ['ctaBackground']);
          if (uploaded[0]) ctaBand.backgroundImage = uploaded[0].url;
        }
      }
      formData.ctaBand = ctaBand;
      return formData;
    }
    

    return formData;
  }

  /* -------------------------------------------------------------------------- */
  /*                             PAGINATION (MISSING METHOD)                     */
  /* -------------------------------------------------------------------------- */

  async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<PaginatedResponseDto<EventLayoutResponseDto>> {
    try {
      const result = await this.eventLayoutRepository.getPaginated(listRequestDto);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event Layout'));

      const dataList = plainToInstance(EventLayoutResponseDto, result.list);
      const metaData = getPaginationMetadata(result.count, listRequestDto.skip, listRequestDto.limit);

      return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('Event Layout'), dataList, metaData);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }
}
