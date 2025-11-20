import {
  Injectable,
  HttpException,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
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
  HomeLayoutResponseDto,
  CreateHomeLayoutRequestDto,
  UpdateHomeLayoutRequestDto
} from '../dto';
import { HomeLayoutRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { HomeSectionType } from 'src/common/schemas/home-layout.schema';
import { ActivityLogService } from 'src/modules/common/activity-log/service';

@Injectable()
export class HomeLayoutService {
  constructor(
    private readonly homeLayoutRepository: HomeLayoutRepository,
    private readonly fileUploadService: FileUploadService,
    private readonly activityLogService: ActivityLogService
  ) { }


  async createLayout(createDto: CreateHomeLayoutRequestDto, userId): Promise<StringResponseDto>{
    try {
      const { sportId, slugName } = createDto;

      const layout = await this.homeLayoutRepository.find();
      if(!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home'));

      const result = await this.homeLayoutRepository.createOrUpdate(createDto);
      if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Home Layout'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT.CREATE.action,
        ACTIVITY.SPORT_LAYOUT.CREATE.description,
      );

      return { message: MSG.COMMON.CREATE('Home Layout')};

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async updateLayout(createDto: UpdateHomeLayoutRequestDto, userId): Promise<StringResponseDto>{
    try {
      const { _id } = createDto;

      const sport = await this.homeLayoutRepository.findOne(_id);
      if(!sport) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home'));

      const result = await this.homeLayoutRepository.createOrUpdate(createDto);
      if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Home Layout'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.SPORT_LAYOUT.UPDATE.action,
  ACTIVITY.SPORT_LAYOUT.UPDATE.description,
);

      return { message: MSG.COMMON.CREATE('Home Layout')};

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async StatusUpdateLayout(id, userId): Promise<StringResponseDto>{
    try {

      const sportsLayout = await this.homeLayoutRepository.findOneById(id);
      if(!sportsLayout) throw new ConflictException(MSG.ERROR.CONFLICT('Home Layout'));

      const result = await this.homeLayoutRepository.statusUpdate(id, !sportsLayout.isActive);
      if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Home Layout'));

      await this.activityLogService.logActivity(
        userId,
        sportsLayout.isActive ? ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_INACTIVE.action : ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_ACTIVE.action,
        sportsLayout.isActive ? ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_INACTIVE.description : ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_ACTIVE.description,
      );

      return { message: MSG.COMMON.STATUS_UPDATE('Home Layout Status')};

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteLayout(id: string, userId): Promise<StringResponseDto> {
    try {
      const result = await this.homeLayoutRepository.delete(id);
      if (!result) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Home Layout'));
      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT.DELETE.action,
       ACTIVITY.SPORT_LAYOUT.DELETE.description,
      );
      return { message: MSG.COMMON.DELETE('Home Layout') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  
  async getAll(): Promise<ArrayResponseDto<HomeLayoutResponseDto>> {
    try {
      const catagory = await this.homeLayoutRepository.getAll();
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));
      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ONE('Home Layout'),
        plainToInstance(HomeLayoutResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async findOne(id: string): Promise<ObjectResponseDto<HomeLayoutResponseDto>> {
    try {
      const catagory = await this.homeLayoutRepository.findOneById(id);
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Home Layout'),
        plainToInstance(HomeLayoutResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async createSection(formData: any, fileNames: string[], files: Express.Multer.File[], userId): Promise<StringResponseDto> {
    try {
      const { type, rank, layoutId, _id } = formData;
    

      const homeLayout: any = await this.homeLayoutRepository.findOne(layoutId);
      if(!homeLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));
      
      let sectionList = homeLayout?.sectionList ?? [];

      if(sectionList.some((el)=> el._id.toString()==_id))
        throw new ConflictException(MSG.ERROR.CONFLICT('Home Layout Type'));

      if(rank > sectionList.length+1)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));

      if(files.length){
        formData = await this.imageUpdate(`uploads/layouts/home/${layoutId}`, files, fileNames, formData);
      }

      sectionList.forEach((el)=>{
        if (rank <= el.rank) el.rank++;
      })
      sectionList.push(formData);

      const result = await this.homeLayoutRepository.updateSectionList(homeLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Home Layout'));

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
      const { type, rank, layoutId, _id } = formData;

      const homeLayout: any = await this.homeLayoutRepository.findOne(layoutId);
      if(!homeLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));
      
      let sectionList = homeLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el)=> el.type==type)
      if(typeIndex==-1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Home Layout Type'));

      if(rank > sectionList.length+1)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));

      if(files.length){
        formData = await this.imageUpdate(`uploads/layouts/home`, files, fileNames, formData);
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

      const result = await this.homeLayoutRepository.updateSectionList(homeLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Home Layout'));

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

      const sportsLayout: any = await this.homeLayoutRepository.findOneById(id);
      if(!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));
      
      let sectionList = sportsLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el)=> el._id.toString()==sectionId)
      if(typeIndex==-1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Home Layout Type'));

      sectionList[typeIndex].isActive = !sectionList[typeIndex].isActive;

      const result = await this.homeLayoutRepository.updateSectionList(sportsLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Home Layout'));

        await this.activityLogService.logActivity(
        userId,
        sectionList[typeIndex].isActive ? ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.action : ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.action,
       sectionList[typeIndex].isActive ? ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.description : ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.description,
      );
      
      return { message: MSG.COMMON.CREATE(`home Layout}`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteSection(id: string, sectionId: string, userId): Promise<StringResponseDto> {
    try {

      const sportsLayout: any = await this.homeLayoutRepository.findOneById(id);
      if(!sportsLayout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));
      
      let sectionList = sportsLayout?.sectionList ?? [];

      const typeIndex = sectionList.findIndex((el)=> el._id.toString()==sectionId)
      if(typeIndex==-1) throw new InternalServerErrorException(MSG.ERROR.INVALID('Home Layout Type'));

      const deletedRank = sectionList[typeIndex].rank;
      sectionList.splice(typeIndex, 1);

      sectionList.forEach(el => {
        if (el.rank > deletedRank) {
          el.rank--;
        }
      });

      const result = await this.homeLayoutRepository.updateSectionList(sportsLayout._id, sectionList);
      if(!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Home Layout'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.SPORT_LAYOUT_SECTION.DELETE.action,
 ACTIVITY.SPORT_LAYOUT_SECTION.DELETE.description,
);
      
      return { message: MSG.COMMON.CREATE(`home Layout`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

    async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<PaginatedResponseDto<HomeLayoutResponseDto>> {
    try {
      const result = await this.homeLayoutRepository.getPaginated(listRequestDto);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home'));
      const dataList = plainToInstance(HomeLayoutResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('Home'), dataList, metaData);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }



  async imageUpdate(rootPath, files, fileNames, formData){
    const { type, heroImages, rucMovementDetails,aboutDetails, photos, videos, ctaBand } = formData;
    let imageList: any = []
    if(type==HomeSectionType.VIDEO_GALLERY){
      imageList = await this.fileUploadService.saveVideosLocally(rootPath, files, fileNames);
    } else {
      imageList = await this.fileUploadService.saveFilesLocally(rootPath, files, fileNames);
    }
        if(type==HomeSectionType.HERO){
          heroImages.forEach((el)=>{
            const desktopImage = imageList.find((iml)=> iml.name==el.desktopImageName);
            if(desktopImage) el.desktopImage = desktopImage.url;
            const mobileImage = imageList.find((iml)=> iml.name==el.mobileImageName);
            if(mobileImage) el.mobileImage = mobileImage.url;
          })
        }else if(type==HomeSectionType.PHOTO_GALLERY){
          photos.forEach((el)=>{
            const desktopImage = imageList.find((iml)=> iml.name==el.imageName);
            if(desktopImage) el.imageUrl = desktopImage.url;
          })
        }else if(type==HomeSectionType.VIDEO_GALLERY){
          videos.forEach((el)=>{
            const desktopImage = imageList.find((iml)=> iml.name==el.videoName);
            if(desktopImage) {el.videoUrl = desktopImage.url; el.thumbnailUrl = desktopImage.path;}
          })
        }
        else if(type==HomeSectionType.RucMOVEMENT){
            const desktopImage = imageList.find((iml)=> iml.name==rucMovementDetails.backgroundImageName);
            if(desktopImage) {rucMovementDetails.backgroundImage = desktopImage.url;}
        }else if(type==HomeSectionType.ABOUT){
          aboutDetails.images.forEach((el)=>{
            const desktopImage = imageList.find((iml)=> iml.name==el.imageName);
            if(desktopImage) el.imageUrl = desktopImage.url;
          })
        }

        return formData
  }
}
