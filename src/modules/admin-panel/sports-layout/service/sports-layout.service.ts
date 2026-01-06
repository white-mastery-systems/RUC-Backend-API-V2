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
  SportsLayoutResponseDto,
  UpdateLayoutSportRequestDto,
  CreateLayoutSportRequestDto
} from '../dto';
import { SportsLayoutRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { SectionType } from 'src/common/schemas/sports-layouts.schema';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { AdminSSEService } from 'src/modules/common/sse/service';

@Injectable()
export class SportsLayoutService {
  constructor(
    private readonly sportsLayoutRepository: SportsLayoutRepository,
    private readonly fileUploadService: FileUploadService,
    private readonly activityLogService: ActivityLogService,
    private readonly adminSSEService: AdminSSEService
  ) { }


  async createLayout(createDto: CreateLayoutSportRequestDto, userId, userName, files): Promise<StringResponseDto> {
    try {
      const { sportId, slugName, name } = createDto;

      if (!slugName) {
        throw new BadRequestException(MSG.ERROR.INVALID('Slug name'));
      }

      const sport = await this.sportsLayoutRepository.findSport(sportId);
      if (!sport) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));

      const sportsLayout = await this.sportsLayoutRepository.findOneBySlug(sportId, slugName);
      if (sportsLayout) throw new ConflictException(MSG.ERROR.CONFLICT('Sports Layout'));

      if(files.length){
        const rootPath = `uploads/layout/sport`;
        const fileList = await this.fileUploadService.saveFilesLocally(
          rootPath,
          files,
          ['sportLogo'],
        );
        createDto.logo = fileList[0].url
      }

      const result = await this.sportsLayoutRepository.createOrUpdate(createDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT.CREATE.action,
        ACTIVITY.SPORT_LAYOUT.CREATE.description,
      );

      this.adminSSEService.notifyUser(
        userId,
        { message: NOTIFICATION_TEXT.SPORT_MANAGEMENT.CREATE(userName, name ?? '') }, 'sports_layout'
      );

      return { message: MSG.COMMON.CREATE('Sports Layout') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async updateLayout(createDto: UpdateLayoutSportRequestDto, userId, userName, files): Promise<StringResponseDto> {
    try {
      const { sportId, slugName, _id, name } = createDto;

      if (!slugName) {
        throw new BadRequestException(MSG.ERROR.INVALID('Slug name'));
      }

      const sport = await this.sportsLayoutRepository.findSport(sportId);
      if (!sport) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));

      const sportsLayout = await this.sportsLayoutRepository.findOneBySlug(sportId, slugName, _id);
      if (sportsLayout) throw new ConflictException(MSG.ERROR.CONFLICT('Sports Layout'));

      if(files.length){
        const rootPath = `uploads/layout/sport`;
        const fileList = await this.fileUploadService.saveFilesLocally(
          rootPath,
          files,
          ['sportLogo'],
        );
        createDto.logo = fileList[0].url
      }

      const result = await this.sportsLayoutRepository.createOrUpdate(createDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT.UPDATE.action,
        ACTIVITY.SPORT_LAYOUT.UPDATE.description,
      );

      this.adminSSEService.notifyUser(
        userId,
        { message: NOTIFICATION_TEXT.SPORT_MANAGEMENT.UPDATE(userName, name ?? '') }, 'sports_layout'
      );

      return { message: MSG.COMMON.UPDATE('Sports Layout') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async StatusUpdateLayout(id, userId, userName): Promise<StringResponseDto> {
    try {
      const sportsLayout = await this.sportsLayoutRepository.findOneById(id);
      if (!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));

      const result = await this.sportsLayoutRepository.statusUpdate(id, !sportsLayout.isActive);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      this.activityLogService.logActivity(
        userId,
        sportsLayout.isActive ? ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_INACTIVE.action : ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_ACTIVE.action,
        sportsLayout.isActive ? ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_INACTIVE.description : ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_ACTIVE.description,
      );

      this.adminSSEService.notifyUser(
        userId,
        { message: NOTIFICATION_TEXT.SPORT_MANAGEMENT.UPDATE(userName, result.name ?? '') }, 'sports_layout'
      );

      return { message: MSG.COMMON.STATUS_UPDATE('Sports Layout Status') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteLayout(id: string, userId, userName): Promise<StringResponseDto> {
    try {
      const result = await this.sportsLayoutRepository.delete(id);
      if (!result) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Sports Layout'));
      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT.DELETE.action,
        ACTIVITY.SPORT_LAYOUT.DELETE.description,
      );
      this.adminSSEService.notifyUser(
        userId,
        { message: NOTIFICATION_TEXT.SPORT_MANAGEMENT.DELETE(userName, '') }, 'sports_layout'
      );

      return { message: MSG.COMMON.DELETE('Sports Layout') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }


  async getAll(): Promise<ArrayResponseDto<SportsLayoutResponseDto>> {
    try {
      const catagory = await this.sportsLayoutRepository.getAll();
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));
      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ONE('Sports Layout'),
        plainToInstance(SportsLayoutResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async findOne(id: string): Promise<ObjectResponseDto<SportsLayoutResponseDto>> {
    try {
      const catagory = await this.sportsLayoutRepository.findOneById(id);
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Sports Layout'),
        plainToInstance(SportsLayoutResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async createSection(formData: any, fileNames: string[], files: Express.Multer.File[], userId, userName): Promise<StringResponseDto> {
    try {
      const { type, sportId, rank, layoutId } = formData;

      const sport = await this.sportsLayoutRepository.findSport(sportId);
      if (!sport) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));

      const sportsLayout: any = await this.sportsLayoutRepository.findOne(sportId, layoutId);
      if (!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));

      let sectionList = sportsLayout?.sectionList ?? [];

      if (rank > sectionList.length + 1)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));

      // Process file uploads if files exist
      if (files?.length) {
        formData = await this.processFileUploads(
          `uploads/sports-layouts/${sportId}/${layoutId}`,
          files,
          fileNames,
          formData,
          type
        );
      }

      sectionList.forEach((el) => {
        if (rank <= el.rank) el.rank++;
      });
      sectionList.push(formData);

      const result = await this.sportsLayoutRepository.updateSectionList(sportId, sportsLayout._id, sectionList);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT_SECTION.CREATE.action,
        ACTIVITY.SPORT_LAYOUT_SECTION.CREATE.description,
      );

      this.adminSSEService.notifyUser(
        userId,
        { message: NOTIFICATION_TEXT.SPORT_MANAGEMENT.UPDATE(userName, result.name ?? '') }, 'sports_layout'
      );

      return { message: MSG.COMMON.CREATE(`Sports Layout ${type}`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async updateSection(formData: any, fileNames: string[], files: Express.Multer.File[], userId, userName): Promise<StringResponseDto> {
    try {
      const { type, sportId, rank, layoutId } = formData;

      const sport = await this.sportsLayoutRepository.findSport(sportId);
      if (!sport) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));

      const sportsLayout: any = await this.sportsLayoutRepository.findOne(sportId, layoutId);
      if (!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));

      let sectionList = sportsLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el) => el.type == type);
      if (typeIndex == -1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Sports Layout Type'));

      if (rank > sectionList.length + 1)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));

      // Process file uploads if files exist
      if (files?.length) {
        formData = await this.processFileUploads(
          `uploads/sports-layouts/${sportId}/${layoutId}`,
          files,
          fileNames,
          formData,
          type
        );
      }

      const prevRank = sectionList[typeIndex].rank;
      if (prevRank < rank) {
        sectionList.forEach((el: any) => {
          if (prevRank < el.rank && rank >= el.rank) el.rank--;
        });
      } else if (prevRank > rank) {
        sectionList.forEach((el: any) => {
          if (prevRank > el.rank && rank <= el.rank) el.rank++;
        });
      }
      Object.assign(sectionList[typeIndex], formData);

      const result = await this.sportsLayoutRepository.updateSectionList(sportId, sportsLayout._id, sectionList);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT_SECTION.UPDATE.action,
        ACTIVITY.SPORT_LAYOUT_SECTION.UPDATE.description,
      );

      this.adminSSEService.notifyUser(
        userId,
        { message: NOTIFICATION_TEXT.SPORT_MANAGEMENT.UPDATE(userName, result.name ?? '') }, 'sports_layout'
      );

      return { message: MSG.COMMON.UPDATE(`Sports Layout ${type}`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async StatusupdateSection(id: string, sectionId: string, userId, userName): Promise<StringResponseDto> {
    try {
      const sportsLayout: any = await this.sportsLayoutRepository.findOneById(id);
      if (!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));

      let sectionList = sportsLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el) => el._id.toString() == sectionId);
      if (typeIndex == -1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Sports Layout Type'));

      sectionList[typeIndex].isActive = !sectionList[typeIndex].isActive;

      const result = await this.sportsLayoutRepository.updateSectionList(sportsLayout.sportId, sportsLayout._id, sectionList);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      await this.activityLogService.logActivity(
        userId,
        sectionList[typeIndex].isActive ? ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.action : ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.action,
        sectionList[typeIndex].isActive ? ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.description : ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.description,
      );

      this.adminSSEService.notifyUser(
        userId,
        { message: NOTIFICATION_TEXT.SPORT_MANAGEMENT.UPDATE(userName, result.name ?? '') }, 'sports_layout'
      );
      return { message: MSG.COMMON.STATUS_UPDATE(`Sports Layout Section`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteSection(id: string, sectionId: string, userId, userName): Promise<StringResponseDto> {
    try {
      const sportsLayout: any = await this.sportsLayoutRepository.findOneById(id);
      if (!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));

      let sectionList = sportsLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el) => el._id.toString() == sectionId);
      if (typeIndex == -1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Sports Layout Type'));

      const deletedRank = sectionList[typeIndex].rank;
      sectionList.splice(typeIndex, 1);

      sectionList.forEach(el => {
        if (el.rank > deletedRank) {
          el.rank--;
        }
      });

      const result = await this.sportsLayoutRepository.updateSectionList(sportsLayout.sportId, sportsLayout._id, sectionList);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT_SECTION.DELETE.action,
        ACTIVITY.SPORT_LAYOUT_SECTION.DELETE.description,
      );

      this.adminSSEService.notifyUser(
        userId,
        { message: NOTIFICATION_TEXT.SPORT_MANAGEMENT.UPDATE(userName, result.name ?? '') }, 'sports_layout'
      );

      return { message: MSG.COMMON.DELETE(`Sports Layout Section`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<PaginatedResponseDto<SportsLayoutResponseDto>> {
    try {
      const result = await this.sportsLayoutRepository.getPaginated(listRequestDto);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));
      const dataList = plainToInstance(SportsLayoutResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('Sports'), dataList, metaData);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  /**
   * Process file uploads for different section types
   * Maps fileNames to files and saves them with proper paths
   * 
   * Frontend sends: { desktopImage: "hero-desktop-1", mobileImage: "hero-mobile-1" }
   * fileNames: ["hero-desktop-1", "hero-mobile-1"]
   * 
   * Output: desktopImage_09122025143025_516_1127.jpg
   */
  private async processFileUploads(
    rootPath: string,
    files: Express.Multer.File[],
    fileNames: string[],
    formData: any,
    type: SectionType
  ): Promise<any> {
    const { heroImages, tournamentDetails, handBookDetails, photos, videos, ctaBand } = formData;

    // Create a map of fileName -> file for easy lookup
    const fileMap = new Map<string, Express.Multer.File>();
    fileNames.forEach((name, index) => {
      if (files[index]) {
        fileMap.set(name, files[index]);
      }
    });

    switch (type) {
      case SectionType.HERO:
        if (heroImages?.length) {
          // Collect all hero image files
          const desktopFiles: Express.Multer.File[] = [];
          const desktopNames: string[] = [];
          const mobileFiles: Express.Multer.File[] = [];
          const mobileNames: string[] = [];

          heroImages.forEach((el: any, index: number) => {
            // Check for desktop image - el.desktopImage contains the key like "hero-desktop-1"
            if (el.desktopImage && fileMap.has(el.desktopImage)) {
              desktopFiles.push(fileMap.get(el.desktopImage)!);
              desktopNames.push(`desktopImage_${index + 1}`);
            }
            // Check for mobile image - el.mobileImage contains the key like "hero-mobile-1"
            if (el.mobileImage && fileMap.has(el.mobileImage)) {
              mobileFiles.push(fileMap.get(el.mobileImage)!);
              mobileNames.push(`mobileImage_${index + 1}`);
            }
          });

          // Upload desktop and mobile images in parallel
          const [desktopList, mobileList] = await Promise.all([
            desktopFiles.length
              ? this.fileUploadService.saveFilesLocally(
                `${rootPath}`,
                desktopFiles,
                desktopNames
              )
              : Promise.resolve([]),
            mobileFiles.length
              ? this.fileUploadService.saveFilesLocally(
                `${rootPath}`,
                mobileFiles,
                mobileNames
              )
              : Promise.resolve([])
          ]);

          // Map uploaded files back to heroImages
          let desktopIdx = 0;
          let mobileIdx = 0;
          heroImages.forEach((el: any) => {
            if (el.desktopImage && fileMap.has(el.desktopImage)) {
              if (desktopList[desktopIdx]) {
                el.desktopImage = desktopList[desktopIdx].url;
                desktopIdx++;
              }
            }
            if (el.mobileImage && fileMap.has(el.mobileImage)) {
              if (mobileList[mobileIdx]) {
                el.mobileImage = mobileList[mobileIdx].url;
                mobileIdx++;
              }
            }
          });
        }
        break;

      case SectionType.TOURNAMENT_DETAILS:
        if (tournamentDetails?.imageUrl && fileMap.has(tournamentDetails.imageUrl)) {
          const imageList = await this.fileUploadService.saveFilesLocally(
            `${rootPath}`,
            [fileMap.get(tournamentDetails.imageUrl)!],
            ['tournamentImage']
          );
          if (imageList.length) {
            tournamentDetails.imageUrl = imageList[0].url;
          }
        }
        break;

      case SectionType.HANDBOOK:
        if (handBookDetails) {
          const handbookList = Array.isArray(handBookDetails) ? handBookDetails : [handBookDetails];

          // Collect all handbook files
          const imageFiles: Express.Multer.File[] = [];
          const imageNames: string[] = [];
          const bookFiles: Express.Multer.File[] = [];
          const bookNames: string[] = [];

          handbookList.forEach((handbook: any, index: number) => {
            if (handbook.imageUrl && fileMap.has(handbook.imageUrl)) {
              imageFiles.push(fileMap.get(handbook.imageUrl)!);
              imageNames.push(`handbookImage_${index + 1}`);
            }
            if (handbook.handBookUrl && fileMap.has(handbook.handBookUrl)) {
              bookFiles.push(fileMap.get(handbook.handBookUrl)!);
              bookNames.push(`handbook_${index + 1}`);
            }
          });

          // Upload all handbook files in parallel
          const [imageList, bookList] = await Promise.all([
            imageFiles.length
              ? this.fileUploadService.saveFilesLocally(
                `${rootPath}`,
                imageFiles,
                imageNames
              )
              : Promise.resolve([]),
            bookFiles.length
              ? this.fileUploadService.saveFilesLocally(
                `${rootPath}`,
                bookFiles,
                bookNames
              )
              : Promise.resolve([])
          ]);

          // Map uploaded files back to handBookDetails
          let imgIdx = 0;
          let bookIdx = 0;
          handbookList.forEach((handbook: any) => {
            if (handbook.imageUrl && fileMap.has(handbook.imageUrl)) {
              if (imageList[imgIdx]) {
                handbook.imageUrl = imageList[imgIdx].url;
                imgIdx++;
              }
            }
            if (handbook.handBookUrl && fileMap.has(handbook.handBookUrl)) {
              if (bookList[bookIdx]) {
                handbook.handBookUrl = bookList[bookIdx].url;
                bookIdx++;
              }
            }
          });

          formData.handBookDetails = handbookList;
        }
        break;

      case SectionType.PHOTO_GALLERY:
        if (photos?.length) {
          // Collect all photo files
          const photoFiles: Express.Multer.File[] = [];
          const photoNames: string[] = [];

          photos.forEach((el: any, index: number) => {
            if (el.imageUrl && fileMap.has(el.imageUrl)) {
              photoFiles.push(fileMap.get(el.imageUrl)!);
              photoNames.push(`photo_${index + 1}`);
            }
          });

          if (photoFiles.length) {
            const photoList = await this.fileUploadService.saveFilesLocally(
              `${rootPath}`,
              photoFiles,
              photoNames
            );

            // Map uploaded files back to photos
            let photoIdx = 0;
            photos.forEach((el: any) => {
              if (el.imageUrl && fileMap.has(el.imageUrl)) {
                if (photoList[photoIdx]) {
                  el.imageUrl = photoList[photoIdx].url;
                  photoIdx++;
                }
              }
            });
          }
        }
        break;

      case SectionType.VIDEO_GALLERY:
        if (videos?.length) {
          // Collect all video files
          const videoFiles: Express.Multer.File[] = [];
          const videoNames: string[] = [];

          videos.forEach((el: any, index: number) => {
            if (el.videoUrl && fileMap.has(el.videoUrl)) {
              videoFiles.push(fileMap.get(el.videoUrl)!);
              videoNames.push(`video_${index + 1}`);
            }
          });

          if (videoFiles.length) {
            const videoList = await this.fileUploadService.saveVideosLocally(
              `${rootPath}`,
              videoFiles,
              videoNames
            );

            // Map uploaded files back to videos
            // videoList returns: { name, url (video path), path (thumbnail path), size, type }
            let videoIdx = 0;
            videos.forEach((el: any) => {
              if (el.videoUrl && fileMap.has(el.videoUrl)) {
                if (videoList[videoIdx]) {
                  el.videoUrl = videoList[videoIdx].url;
                  el.thumbnailUrl = videoList[videoIdx].path;
                  videoIdx++;
                }
              }
            });
          }
        }
        break;

      case SectionType.CTA_BAND:
        if (ctaBand?.backgroundImage && fileMap.has(ctaBand.backgroundImage)) {
          const imageList = await this.fileUploadService.saveFilesLocally(
            `${rootPath}`,
            [fileMap.get(ctaBand.backgroundImage)!],
            ['backgroundImage']
          );
          if (imageList.length) {
            ctaBand.backgroundImage = imageList[0].url;
          }
        }
        break;
    }

    return formData;
  }
}