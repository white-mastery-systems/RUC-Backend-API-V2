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
  ArrayResponseDto,
} from 'src/common/dtos';
import { ACTIVITY, MSG } from 'src/common/constants';
import { getPaginationMetadata } from 'src/utils';

import { GalleryRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { EventSectionType } from 'src/common/schemas/events-layout.schema';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { GalleryResponseDto, GalleryListRequestDto } from '../dto';

@Injectable()
export class GalleryService {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly fileUploadService: FileUploadService,
    private readonly activityLogService: ActivityLogService
  ) { }

  async getAll(): Promise<ArrayResponseDto<GalleryResponseDto>> {
    try {
      const catagory = await this.galleryRepository.getAll();
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Gallery'));
      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ONE('Gallery'),
        plainToInstance(GalleryResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getPaginated(
    listRequestDto: GalleryListRequestDto
  ): Promise<PaginatedResponseDto<GalleryResponseDto>> {
    try {
      const result = await this.galleryRepository.getPaginated(listRequestDto);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Gallery'));
      const dataList = plainToInstance(GalleryResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('Gallery'), dataList, metaData);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }


  async createGallery(formData: any, imagefileNames: string[], imageFiles: Express.Multer.File[], videofileNames: string[], videoFiles: Express.Multer.File[], coverImageFiles: Express.Multer.File[], userId): Promise<StringResponseDto> {
    try {
      const { title, galleryType, imageUrls, videos } = formData;

      const gallery: any = await this.galleryRepository.findOneByTitle(title, galleryType);
      if (gallery) throw new ConflictException(MSG.ERROR.CONFLICT('title'));

      if (imageFiles?.length || videoFiles?.length || coverImageFiles?.length) {
        const uploadPromises: Promise<any>[] = [];

        if (imageFiles?.length) {
          uploadPromises.push(
            this.fileUploadService.saveFilesLocally(
              `uploads/gallery/${galleryType}/image`,
              imageFiles,
              imagefileNames
            )
          );
        } else {
          uploadPromises.push(Promise.resolve([]));
        }

        if (videoFiles?.length) {
          uploadPromises.push(
            this.fileUploadService.saveVideosLocally(
              `uploads/gallery/${galleryType}/video`,
              videoFiles,
              videofileNames
            )
          );
        } else {
          uploadPromises.push(Promise.resolve([]));
        }

        if (coverImageFiles?.length) {
          uploadPromises.push(
            this.fileUploadService.saveFilesLocally(
              `uploads/gallery/${galleryType}/coverImage`,
              coverImageFiles,
              ["coverImage"]
            )
          );
        } else {
          uploadPromises.push(Promise.resolve([]));
        }

        const [imageList = [], videoList = [], coverImage = []] = await Promise.all(uploadPromises);

        // use imageList, videoList, coverImage here
        if (imageList.length) formData.imageUrls = await this.imageUpload(imageUrls, imageList, false)
        if (videoList.length) formData.videos = await this.imageUpload(videos, videoList, true)
        if (coverImage.length) formData.coverImage = coverImage[0].url
      }

      const result = await this.galleryRepository.createOrUpdate(formData);
      if (!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.GALLERY.CREATE.action,
        ACTIVITY.GALLERY.CREATE.description,
      );

      return { message: MSG.COMMON.CREATE(`Gallery`) };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async updateGallery(formData: any, imagefileNames: string[], imageFiles: Express.Multer.File[], videofileNames: string[], videoFiles: Express.Multer.File[], coverImageFiles: Express.Multer.File[], userId): Promise<StringResponseDto> {
    try {
      const { title, galleryType, imageUrls, videos, _id } = formData;

      const gallery = await this.galleryRepository.findOne(_id);
      if (!gallery) throw new NotFoundException(MSG.ERROR.NOT_FOUND('gallery'));

      const exists: any = await this.galleryRepository.findOneByTitle(title, galleryType, _id);
      if (exists) throw new ConflictException(MSG.ERROR.CONFLICT('title'));

      if (imageFiles?.length || videoFiles?.length || coverImageFiles?.length) {
        const uploadPromises: Promise<any>[] = [];

        if (imageFiles?.length) {
          uploadPromises.push(
            this.fileUploadService.saveFilesLocally(`uploads/gallery/${galleryType}/image`, imageFiles, imagefileNames)
          );
        } else uploadPromises.push(Promise.resolve([]));

        if (videoFiles?.length) {
          uploadPromises.push(
            this.fileUploadService.saveVideosLocally(`uploads/gallery/${galleryType}/video`, videoFiles, videofileNames)
          );
        } else uploadPromises.push(Promise.resolve([]));

        if (coverImageFiles?.length) {
          uploadPromises.push(
            this.fileUploadService.saveFilesLocally(`uploads/gallery/${galleryType}/coverImage`, coverImageFiles, ['coverImage'])
          );
        } else uploadPromises.push(Promise.resolve([]));

        const [imageList = [], videoList = [], coverImage = []] = await Promise.all(uploadPromises);

        // use imageList, videoList, coverImage here
        if (imageList?.length) formData.imageUrls = await this.imageUpload(imageUrls, imageList, false)
        if (videoList?.length) formData.videos = await this.imageUpload(videos, videoList, true)
        if (coverImage?.length) formData.coverImage = coverImage[0].url
      }

      const result = await this.galleryRepository.createOrUpdate(formData);
      if (!result) new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event Layout'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.GALLERY.CREATE.action,
        ACTIVITY.GALLERY.CREATE.description,
      );

      return { message: MSG.COMMON.UPDATE('Gallery') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async findOne(id): Promise<ObjectResponseDto<GalleryResponseDto>> {
    try {

      const gallery = await this.galleryRepository.findOne(id);
      if (!gallery) throw new ConflictException(MSG.ERROR.CONFLICT('Gallery'));

      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Gallery'),
        plainToInstance(GalleryResponseDto, gallery),
      );

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async statusGallery(id, userId): Promise<StringResponseDto> {
    try {

      const gallery = await this.galleryRepository.findOne(id);
      if (!gallery) throw new ConflictException(MSG.ERROR.CONFLICT('Gallery'));

      const result = await this.galleryRepository.statusUpdate(id, !gallery.isActive);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Gallery'));

      await this.activityLogService.logActivity(
        userId,
        gallery.isActive ? ACTIVITY.GALLERY.STATUS_CHANGE_INACTIVE.action : ACTIVITY.GALLERY.STATUS_CHANGE_ACTIVE.action,
        gallery.isActive ? ACTIVITY.GALLERY.STATUS_CHANGE_INACTIVE.description : ACTIVITY.GALLERY.STATUS_CHANGE_ACTIVE.description,
      );

      return { message: MSG.COMMON.STATUS_UPDATE('Gallery Status') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deleteGallery(id: string, userId): Promise<StringResponseDto> {
    try {
      const result = await this.galleryRepository.delete(id);
      if (!result) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Gallery'));
      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.GALLERY.DELETE.action,
        ACTIVITY.GALLERY.DELETE.description,
      );
      return { message: MSG.COMMON.DELETE('Gallery') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async imageUpload(oldFiles: any[], newFiles: any[], isVideo): Promise<any[]> {
    if (!Array.isArray(oldFiles) || !Array.isArray(newFiles)) return [];

    oldFiles.forEach((oldFile) => {
      const matched = newFiles.find((file) => file.name === oldFile.name);
      if (matched) {
        if (isVideo) oldFile.videoUrl = matched.url;
        else oldFile.imageUrl = matched.url;
      }
    });

    return oldFiles;
  }
}
