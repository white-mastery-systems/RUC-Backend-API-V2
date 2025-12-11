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
  ArrayResponseDto,
} from 'src/common/dtos';

import { ACTIVITY, MSG } from 'src/common/constants';
import {
  HomeLayoutResponseDto,
  CreateHomeLayoutRequestDto,
  UpdateHomeLayoutRequestDto,
  SaveHomeLayoutSectionDto,
} from '../dto';

import { HomeLayoutRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { ActivityLogService } from 'src/modules/common/activity-log/service';

@Injectable()
export class HomeLayoutService {
  constructor(
    private readonly repo: HomeLayoutRepository,
    private readonly fileUploadService: FileUploadService,
    private readonly activity: ActivityLogService
  ) { }

  // ---------------------------------------------------
  // LAYOUT CRUD
  // ---------------------------------------------------

  async createLayout(dto: CreateHomeLayoutRequestDto, userId): Promise<StringResponseDto> {
    try {
      const created = await this.repo.createOrUpdate(dto);
      if (!created) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Home Layout'));

      await this.activity.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT.CREATE.action,
        ACTIVITY.SPORT_LAYOUT.CREATE.description
      );

      return { message: MSG.COMMON.CREATE('Home Layout') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateLayout(dto: UpdateHomeLayoutRequestDto, userId): Promise<StringResponseDto> {
    try {
      const exists = await this.repo.findOne(dto._id);
      if (!exists) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

      const updated = await this.repo.createOrUpdate(dto);
      if (!updated) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('Home Layout'));

      await this.activity.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT.UPDATE.action,
        ACTIVITY.SPORT_LAYOUT.UPDATE.description
      );

      return { message: MSG.COMMON.UPDATE('Home Layout') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  async toggleLayoutStatus(id: string, userId): Promise<StringResponseDto> {
    try {
      const layout = await this.repo.findOneById(id);
      if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

      const updated = await this.repo.statusUpdate(id, !layout.isActive);
      if (!updated) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('Home Layout'));

      await this.activity.logActivity(
        userId,
        layout.isActive
          ? ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_INACTIVE.action
          : ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_ACTIVE.action,

        layout.isActive
          ? ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_INACTIVE.description
          : ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_ACTIVE.description
      );

      return { message: MSG.COMMON.STATUS_UPDATE('Home Layout') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteLayout(id: string, userId): Promise<StringResponseDto> {
    try {
      const deleted = await this.repo.delete(id);
      if (!deleted) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Home Layout'));

      await this.activity.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT.DELETE.action,
        ACTIVITY.SPORT_LAYOUT.DELETE.description
      );

      return { message: MSG.COMMON.DELETE('Home Layout') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll() {
    try {
      const list = await this.repo.getAll();
      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ALL('Home Layout'),
        plainToInstance(HomeLayoutResponseDto, list)
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id: string) {
    try {
      const obj = await this.repo.findOneById(id);
      if (!obj) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Home Layout'),
        plainToInstance(HomeLayoutResponseDto, obj)
      );

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  // ---------------------------------------------------
  // SECTION CRUD
  // ---------------------------------------------------

  async createSection(dto: SaveHomeLayoutSectionDto, fileNames: string[], files: any[], userId: string) {
    try {
      return await this.saveSection(dto, fileNames, files ?? [], userId, false);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateSection(dto: SaveHomeLayoutSectionDto, fileNames: string[], files: Express.Multer.File[], userId) {
    try {
      return await this.saveSection(dto, fileNames, files, userId, true);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  private async saveSection(dto: SaveHomeLayoutSectionDto, fileNames, files, userId, isEdit) {
    const { layoutId, _id, rank, type } = dto;

    const layout = await this.repo.findOneById(layoutId);
    if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

    let list = layout.sectionList ?? [];

    let index = -1;
    if (isEdit) {
      index = list.findIndex((el: any) => el._id?.toString() === _id);
      if (index === -1) throw new ConflictException(MSG.ERROR.NOT_FOUND('Section'));
    } else {
      // if (list.some((el) => el.type === type))
      //   throw new ConflictException(MSG.ERROR.CONFLICT('Section Type'));
    }

    if (rank > list.length + (isEdit ? 0 : 1))
      throw new BadRequestException(MSG.ERROR.INVALID('Rank'));

    if (files && files.length) {
      dto = await this.updateSectionImages(dto, files, fileNames, layoutId);
    }

    if (isEdit) {
      const oldRank = list[index].rank;
      if (oldRank !== rank) {
        list.forEach((el) => {
          if (oldRank < el.rank && rank >= el.rank) el.rank--;
          else if (oldRank > el.rank && rank <= el.rank) el.rank++;
        });
      }
      // list[index] = Object.fromEntries(
      //   Object.entries({ ...list[index], ...dto }).filter(([_, v]) => v !== undefined)
      // );

      const updatedSection = {
        ...list[index],
        ...dto,
      };

      // Remove undefined fields
      Object.keys(updatedSection).forEach((key) => {
        if (updatedSection[key] === undefined) delete updatedSection[key];
      });

      // Assign back as ANY to match mongoose schema
      list[index] = updatedSection as any;

    } else {
      list.forEach((el) => (rank <= el.rank ? el.rank++ : 0));
      list.push(dto as any);
    }

    const updated = await this.repo.updateSectionList(layout._id, list);
    if (!updated) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('Section'));

    await this.activity.logActivity(
      userId,
      isEdit
        ? ACTIVITY.SPORT_LAYOUT_SECTION.UPDATE.action
        : ACTIVITY.SPORT_LAYOUT_SECTION.CREATE.action,
      isEdit
        ? ACTIVITY.SPORT_LAYOUT_SECTION.UPDATE.description
        : ACTIVITY.SPORT_LAYOUT_SECTION.CREATE.description
    );

    // return { message: MSG.COMMON.UPDATE('Section') };
    return { message: isEdit ? MSG.COMMON.UPDATE('Section') : MSG.COMMON.CREATE('Section') };
  }

  // ---------------------------------------------------
  // STATUS TOGGLE + DELETE
  // ---------------------------------------------------

  async toggleSectionStatus(id: string, sectionId: string, userId) {
    try {
      const layout = await this.repo.findOneById(id);
      if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

      let list = layout.sectionList ?? [];
      const index = list.findIndex((el: any) => el._id?.toString() === sectionId);
      if (index === -1) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout Section'));

      list[index].isActive = !list[index].isActive;

      await this.repo.updateSectionList(layout._id, list);

      await this.activity.logActivity(
        userId,
        list[index].isActive
          ? ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.action
          : ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.action,

        list[index].isActive
          ? ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.description
          : ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.description
      );

      return { message: MSG.COMMON.STATUS_UPDATE('Home Layout Section') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteSection(id: string, sectionId: string, userId) {
    try {
      const layout = await this.repo.findOneById(id);
      if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

      let list = layout.sectionList ?? [];
      const index = list.findIndex((el: any) => el._id?.toString() === sectionId);
      if (index === -1) throw new ConflictException(MSG.ERROR.NOT_FOUND('Section'));

      const removedRank = list[index].rank;
      list.splice(index, 1);

      list.forEach((el) => {
        if (el.rank > removedRank) el.rank--;
      });

      await this.repo.updateSectionList(layout._id, list);

      await this.activity.logActivity(
        userId,
        ACTIVITY.SPORT_LAYOUT_SECTION.DELETE.action,
        ACTIVITY.SPORT_LAYOUT_SECTION.DELETE.description
      );

      return { message: MSG.COMMON.DELETE('Section') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  private async updateSectionImages(
    dto: SaveHomeLayoutSectionDto,
    files: Express.Multer.File[],
    fileNames: string[],
    layoutId: string
  ) {
    const rootPath = `uploads/layouts/home/${layoutId}`;

    // Build a map of placeholder -> file
    const fileMap = new Map<string, Express.Multer.File>();
    fileNames.forEach((name, i) => {
      if (files[i]) fileMap.set(name, files[i]);
    });

    // helper - upload a single file and return URL (or null)
    const uploadFile = async (file: Express.Multer.File, outName: string) => {
      const uploaded = await this.fileUploadService.saveFilesLocally(rootPath, [file], [outName]);
      return uploaded?.[0]?.url ?? null;
    };

    // helper - upload video (returns the video object from service or null)
    const uploadVideo = async (file: Express.Multer.File, outName: string) => {
      // saveVideosLocally typically returns an array of objects: [{ name, url, path, ... }]
      const uploaded = await this.fileUploadService.saveVideosLocally(rootPath, [file], [outName]);
      return uploaded?.[0] ?? null;
    };

    // ---------------- HERO (desktopImage, mobileImage) ----------------
    if (dto.heroImages?.length) {
      let idx = 1;
      for (const hero of dto.heroImages) {
        // frontend should set hero.desktopImage = "<placeholder>" and include that placeholder in fileNames[]
        if (hero.desktopImage && fileMap.has(hero.desktopImage)) {
          const file = fileMap.get(hero.desktopImage)!;
          hero.desktopImage = await uploadFile(file, `hero_desktop_${idx}`);
        }
        if (hero.mobileImage && fileMap.has(hero.mobileImage)) {
          const file = fileMap.get(hero.mobileImage)!;
          hero.mobileImage = await uploadFile(file, `hero_mobile_${idx}`);
        }
        idx++;
      }
    }

    // ---------------- ABOUT IMAGES ----------------
    if (dto.aboutDetails?.images?.length) {
      let idx = 1;
      for (const img of dto.aboutDetails.images) {
        // img.imageUrl is placeholder
        if (img.imageUrl && fileMap.has(img.imageUrl)) {
          const file = fileMap.get(img.imageUrl)!;
          img.imageUrl = await uploadFile(file, `about_${idx}`);
        }
        idx++;
      }
    }

    // ---------------- CTA BACKGROUND ----------------
    if (dto.ctaDetails?.backgroundImage && fileMap.has(dto.ctaDetails.backgroundImage)) {
      const file = fileMap.get(dto.ctaDetails.backgroundImage)!;
      dto.ctaDetails.backgroundImage = await uploadFile(file, `cta_background`);
    }

    // ---------------- PHOTO GALLERY ----------------
    if (dto.photos?.length) {
      let idx = 1;
      for (const p of dto.photos) {
        if (p.imageUrl && fileMap.has(p.imageUrl)) {
          const file = fileMap.get(p.imageUrl)!;
          p.imageUrl = await uploadFile(file, `photo_${idx}`);
        }
        idx++;
      }
    }

    // ---------------- VIDEO GALLERY ----------------
    if (dto.videos?.length) {
      let idx = 1;
      for (const v of dto.videos) {
        if (v.videoUrl && fileMap.has(v.videoUrl)) {
          const file = fileMap.get(v.videoUrl)!;
          const uploaded = await uploadVideo(file, `video_${idx}`);
          if (uploaded) {
            v.videoUrl = uploaded.url;
            // if your saveVideosLocally returns a thumbnail path in `path` (as sports code), map it:
            if (uploaded.path) v.thumbnailUrl = uploaded.path;
          }
        }
        idx++;
      }
    }

    // ---------------- POSTER CARDS ----------------
    if (dto.posterCards?.length) {
      let idx = 1;
      for (const p of dto.posterCards) {
        // p.imageUrl is placeholder
        if (p.imageUrl && fileMap.has(p.imageUrl)) {
          const file = fileMap.get(p.imageUrl)!;
          p.imageUrl = await uploadFile(file, `poster_${idx}`);
        }
        idx++;
      }
    }

    return dto;
  }



}
