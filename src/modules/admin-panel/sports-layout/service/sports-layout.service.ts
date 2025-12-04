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
  SportsLayoutResponseDto,
  UpdateLayoutSportRequestDto,
  CreateLayoutSportRequestDto
} from '../dto';
import { SportsLayoutRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { SectionType } from 'src/common/schemas/sports-layouts.schema';
import { ActivityLogService } from 'src/modules/common/activity-log/service';

@Injectable()
export class SportsLayoutService {
  constructor(
    private readonly sportsLayoutRepository: SportsLayoutRepository,
    private readonly fileUploadService: FileUploadService,
    private readonly activityLogService: ActivityLogService
  ) { }


  async createLayout(createDto: CreateLayoutSportRequestDto, userId): Promise<StringResponseDto>{
    try {
      const { sportId, slugName } = createDto;

      if (!slugName) {
        throw new BadRequestException(MSG.ERROR.INVALID('Slug name'));
      }

      const sport = await this.sportsLayoutRepository.findSport(sportId);
      if(!sport) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));

      const sportsLayout = await this.sportsLayoutRepository.findOneBySlug(sportId, slugName);
      if(sportsLayout) throw new ConflictException(MSG.ERROR.CONFLICT('Sports Layout'));

      const result = await this.sportsLayoutRepository.createOrUpdate(createDto);
      if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT.CREATE.action,
        ACTIVITY.SPORT_LAYOUT.CREATE.description,
      );

      return { message: MSG.COMMON.CREATE('Sports Layout')};

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async updateLayout(createDto: UpdateLayoutSportRequestDto, userId): Promise<StringResponseDto>{
    try {
      const { sportId, slugName, _id } = createDto;

      if (!slugName) {
        throw new BadRequestException(MSG.ERROR.INVALID('Slug name'));
      }

      const sport = await this.sportsLayoutRepository.findSport(sportId);
      if(!sport) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));

      const sportsLayout = await this.sportsLayoutRepository.findOneBySlug(sportId, slugName, _id);
      if(sportsLayout) throw new ConflictException(MSG.ERROR.CONFLICT('Sports Layout'));

      const result = await this.sportsLayoutRepository.createOrUpdate(createDto);
      if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.SPORT_LAYOUT.UPDATE.action,
  ACTIVITY.SPORT_LAYOUT.UPDATE.description,
);

      return { message: MSG.COMMON.CREATE('Sports Layout')};

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async StatusUpdateLayout(id, userId): Promise<StringResponseDto>{
    try {

      const sportsLayout = await this.sportsLayoutRepository.findOneById(id);
      if(!sportsLayout) throw new ConflictException(MSG.ERROR.CONFLICT('Sports Layout'));

      const result = await this.sportsLayoutRepository.statusUpdate(id, !sportsLayout.isActive);
      if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      await this.activityLogService.logActivity(
        userId,
        sportsLayout.isActive ? ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_INACTIVE.action : ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_ACTIVE.action,
        sportsLayout.isActive ? ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_INACTIVE.description : ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_ACTIVE.description,
      );

      return { message: MSG.COMMON.STATUS_UPDATE('Sports Layout Status')};

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteLayout(id: string, userId): Promise<StringResponseDto> {
    try {
      const result = await this.sportsLayoutRepository.delete(id);
      if (!result) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Sports Layout'));
      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT.DELETE.action,
       ACTIVITY.SPORT_LAYOUT.DELETE.description,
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

  async createSection(formData: any, fileNames: string[], files: Express.Multer.File[], userId): Promise<StringResponseDto> {
    try {
      const { type, heroImages, sportId, rank, layoutId } = formData;
      
      const sport = await this.sportsLayoutRepository.findSport(sportId);
      if(!sport) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));

      const sportsLayout: any = await this.sportsLayoutRepository.findOne(sportId, layoutId);
      if(!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));
      
      let sectionList = sportsLayout?.sectionList ?? [];

      // if(sectionList.some((el)=> el.type==type))
      //   throw new ConflictException(MSG.ERROR.CONFLICT('Sports Layout Type'));

      if(rank > sectionList.length+1)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));

      if(files.length){
        formData = await this.imageUpdate(`uploads/layouts/${sportId}/${layoutId}`, files, fileNames, formData);
      }

      sectionList.forEach((el)=>{
        if (rank <= el.rank) el.rank++;
      })
      sectionList.push(formData);
      console.log(sportId, sportsLayout._id, sectionList)
      const result = await this.sportsLayoutRepository.updateSectionList(sportId, sportsLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.SPORT_LAYOUT_SECTION.CREATE.action,
 ACTIVITY.SPORT_LAYOUT_SECTION.CREATE.description,
);
      
      return { message: MSG.COMMON.CREATE(`Sports Layout ${type}`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async updateSection(formData: any, fileNames: string[], files: Express.Multer.File[], userId): Promise<StringResponseDto> {
    try {
      const { type, sportId, rank, layoutId } = formData;
      
      const sport = await this.sportsLayoutRepository.findSport(sportId);
      if(!sport) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));

      const sportsLayout: any = await this.sportsLayoutRepository.findOne(sportId, layoutId);
      if(!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));
      
      let sectionList = sportsLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el)=> el.type==type)
      if(typeIndex==-1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Sports Layout Type'));

      if(rank > sectionList.length+1)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));

      if(files.length){
        formData = await this.imageUpdate(`uploads/layouts/${sportId}`, files, fileNames, formData);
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

      const result = await this.sportsLayoutRepository.updateSectionList(sportId, sportsLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.SPORT_LAYOUT_SECTION.UPDATE.action,
 ACTIVITY.SPORT_LAYOUT_SECTION.UPDATE.description,
);
      
      return { message: MSG.COMMON.CREATE(`Sports Layout ${type}`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async StatusupdateSection(id: string, sectionId: string, userId): Promise<StringResponseDto> {
    try {

      const sportsLayout: any = await this.sportsLayoutRepository.findOneById(id);
      if(!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));
      
      let sectionList = sportsLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el)=> el._id.toString()==sectionId)
      if(typeIndex==-1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Sports Layout Type'));

      sectionList[typeIndex].isActive = !sectionList[typeIndex].isActive;

      const result = await this.sportsLayoutRepository.updateSectionList(sportsLayout.sportId, sportsLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

        await this.activityLogService.logActivity(
        userId,
        sectionList[typeIndex].isActive ? ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.action : ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.action,
       sectionList[typeIndex].isActive ? ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.description : ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.description,
      );
      
      return { message: MSG.COMMON.CREATE(`Sports Layout`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteSection(id: string, sectionId: string, userId): Promise<StringResponseDto> {
    try {

      const sportsLayout: any = await this.sportsLayoutRepository.findOneById(id);
      if(!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Layout'));
      
      let sectionList = sportsLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el)=> el._id.toString()==sectionId)
      if(typeIndex==-1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Sports Layout Type'));

      const deletedRank = sectionList[typeIndex].rank;
      sectionList.splice(typeIndex, 1);

      sectionList.forEach(el => {
        if (el.rank > deletedRank) {
          el.rank--;
        }
      });

      const result = await this.sportsLayoutRepository.updateSectionList(sportsLayout.sportId, sportsLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Sports Layout'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.SPORT_LAYOUT_SECTION.DELETE.action,
 ACTIVITY.SPORT_LAYOUT_SECTION.DELETE.description,
);
      
      return { message: MSG.COMMON.CREATE(`Sports Layout`) };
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



  async imageUpdate(rootPath, files, fileNames, formData){
    const { type, heroImages, tournamentDetails, handBookDetails, photos, videos, ctaBand } = formData;
    let imageList: any = []
    if(type==SectionType.VIDEO_GALLERY){
      imageList = await this.fileUploadService.saveVideosLocally(rootPath, files, fileNames);
    } else {
      imageList = await this.fileUploadService.saveFilesLocally(rootPath, files, fileNames);
    }
        if(type==SectionType.HERO){
          heroImages.forEach((el)=>{
            const desktopImage = imageList.find((iml)=> iml.name==el.desktopImageName);
            if(desktopImage) el.desktopImage = desktopImage.url;
            const mobileImage = imageList.find((iml)=> iml.name==el.mobileImageName);
            if(mobileImage) el.mobileImage = mobileImage.url;
          })
        } else if(type==SectionType.TOURNAMENT_DETAILS){
          const Image = imageList.find((iml)=> iml.name==tournamentDetails.imageName);
          if(Image) tournamentDetails.imageUrl = Image.url;
        }
        else if(type==SectionType.HANDBOOK){
          const handbookList = Array.isArray(handBookDetails)
            ? handBookDetails
            : handBookDetails
            ? [handBookDetails]
            : [];

          handbookList.forEach((handbook) => {
            const image = imageList.find((iml)=> iml.name==handbook.imageName);
            if(image) handbook.imageUrl = image.url;
            const book = imageList.find((iml)=> iml.name==handbook.handBookName);
            if(book) handbook.handBookUrl = book.url;
          });
          formData.handBookDetails = handbookList;
        }else if(type==SectionType.PHOTO_GALLERY){
          photos.forEach((el)=>{
            const desktopImage = imageList.find((iml)=> iml.name==el.imageName);
            if(desktopImage) el.imageUrl = desktopImage.url;
          })
        }else if(type==SectionType.VIDEO_GALLERY){
          videos.forEach((el)=>{
            const desktopImage = imageList.find((iml)=> iml.name==el.videoName);
            if(desktopImage) {el.videoUrl = desktopImage.url; el.thumbnailUrl = desktopImage.path;}
          })
        }else if(type==SectionType.CTA_BAND){
          const Image = imageList.find((iml)=> iml.name==ctaBand.backgroundImageName);
          if(Image) ctaBand.backgroundImage = Image.url;
        }

        return formData
  }
}
