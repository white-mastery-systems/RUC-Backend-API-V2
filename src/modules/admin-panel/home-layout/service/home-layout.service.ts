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
  ArrayResponseDto,
  PaginatedResponseDto,
  ListRequestDto,
} from 'src/common/dtos';
import { ACTIVITY, MSG } from 'src/common/constants';
import { getPaginationMetadata } from 'src/utils';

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

  // ---------------- LAYOUT CRUD ----------------
  async createLayout(dto: CreateHomeLayoutRequestDto, userId): Promise<StringResponseDto> {
    const created = await this.repo.createOrUpdate(dto);
    if (!created) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Home Layout'));

    await this.activity.logActivity(userId, ACTIVITY.SPORT_LAYOUT.CREATE.action, ACTIVITY.SPORT_LAYOUT.CREATE.description);
    return { message: MSG.COMMON.CREATE('Home Layout') };
  }

  async updateLayout(dto: UpdateHomeLayoutRequestDto, userId): Promise<StringResponseDto> {
    const exists = await this.repo.findOne(dto._id);
    if (!exists) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

    const updated = await this.repo.createOrUpdate(dto);
    if (!updated) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('Home Layout'));

    await this.activity.logActivity(userId, ACTIVITY.SPORT_LAYOUT.UPDATE.action, ACTIVITY.SPORT_LAYOUT.UPDATE.description);
    return { message: MSG.COMMON.UPDATE('Home Layout') };
  }

  async toggleLayoutStatus(id: string, userId): Promise<StringResponseDto> {
    const layout = await this.repo.findOneById(id);
    if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

    const updated = await this.repo.statusUpdate(id, !layout.isActive);
    if (!updated) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('Home Layout'));

    await this.activity.logActivity(
      userId,
      layout.isActive ? ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_INACTIVE.action : ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_ACTIVE.action,
      layout.isActive ? ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_INACTIVE.description : ACTIVITY.SPORT_LAYOUT.STATUS_CHANGE_ACTIVE.description
    );

    return { message: MSG.COMMON.STATUS_UPDATE('Home Layout') };
  }

  async deleteLayout(id: string, userId): Promise<StringResponseDto> {
    const deleted = await this.repo.delete(id);
    if (!deleted) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Home Layout'));

    await this.activity.logActivity(userId, ACTIVITY.SPORT_LAYOUT.DELETE.action, ACTIVITY.SPORT_LAYOUT.DELETE.description);
    return { message: MSG.COMMON.DELETE('Home Layout') };
  }

  async getAll() {
    const list = await this.repo.getAll();
    return new ArrayResponseDto(MSG.COMMON.FETCH_ALL('Home Layout'), plainToInstance(HomeLayoutResponseDto, list));
  }

  async findOne(id: string) {
    const obj = await this.repo.findOneById(id);
    if (!obj) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));
    return new ObjectResponseDto(MSG.COMMON.FETCH_ONE('Home Layout'), plainToInstance(HomeLayoutResponseDto, obj));
  }

  // ---------------- SECTION HANDLERS ----------------

  async createSection(dto: SaveHomeLayoutSectionDto, fileNames: string[], files: Express.Multer.File[], userId) {
    return this.saveSection(dto, fileNames, files, userId, false);
  }

  async updateSection(dto: SaveHomeLayoutSectionDto, fileNames: string[], files: Express.Multer.File[], userId) {
    return this.saveSection(dto, fileNames, files, userId, true);
  }

  private async saveSection(dto: SaveHomeLayoutSectionDto, fileNames: string[], files: Express.Multer.File[], userId: string, isEdit: boolean): Promise<StringResponseDto> {
    const { layoutId, _id, rank, type } = dto;

    const layout = await this.repo.findOneById(layoutId);
    if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

    let list = layout.sectionList ?? [];

    // EDIT
    let index = -1;
    if (isEdit) {
      index = list.findIndex((el: any) => (el as any)._id?.toString() === _id);
      if (index === -1) throw new ConflictException(MSG.ERROR.NOT_FOUND('Section'));
    } else {
      // ADD
      if (list.some((el) => el.type === type)) throw new ConflictException(MSG.ERROR.CONFLICT('Section Type'));
    }

    // Rank validation
    if (rank > list.length + (isEdit ? 0 : 1)) {
      throw new InternalServerErrorException(MSG.ERROR.INVALID('Rank'));
    }

    // Upload files
    if (files.length) {
      dto = await this.updateSectionImages(dto, files, fileNames, layoutId);
    }

    // Rank adjustment
    if (isEdit) {
      const oldRank = list[index].rank;
      if (oldRank !== rank) {
        list.forEach((el) => {
          if (oldRank < el.rank && rank >= el.rank) el.rank--;
          else if (oldRank > el.rank && rank <= el.rank) el.rank++;
        });
      }
      // list[index] = { ...list[index], ...dto };
      list[index] = Object.fromEntries(
        Object.entries({ ...list[index], ...dto }).filter(([_, v]) => v !== undefined)
      ) as any;
    } else {
      list.forEach((el) => {
        if (rank <= el.rank) el.rank++;
      });
      list.push(dto as any);
    }

    const updated = await this.repo.updateSectionList(layout._id, list);
    if (!updated) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('Section'));

    await this.activity.logActivity(
      userId,
      isEdit ? ACTIVITY.SPORT_LAYOUT_SECTION.UPDATE.action : ACTIVITY.SPORT_LAYOUT_SECTION.CREATE.action,
      isEdit ? ACTIVITY.SPORT_LAYOUT_SECTION.UPDATE.description : ACTIVITY.SPORT_LAYOUT_SECTION.CREATE.description
    );

    return { message: MSG.COMMON.UPDATE('Section') };
  }

  async toggleSectionStatus(id: string, sectionId: string, userId): Promise<StringResponseDto> {
    const layout = await this.repo.findOneById(id);
    if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

    let list = layout.sectionList ?? [];
    const index = list.findIndex((el: any) => (el as any)._id?.toString() === sectionId);
    if (index === -1) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Section'));

    list[index].isActive = !list[index].isActive;

    await this.repo.updateSectionList(layout._id, list);
    await this.activity.logActivity(
      userId,
      list[index].isActive ? ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.action : ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.action,
      list[index].isActive ? ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_ACTIVE.description : ACTIVITY.SPORT_LAYOUT_SECTION.STATUS_CHANGE_INACTIVE.description
    );

    return { message: MSG.COMMON.STATUS_UPDATE('Section') };
  }

  async deleteSection(id: string, sectionId: string, userId): Promise<StringResponseDto> {
    const layout = await this.repo.findOneById(id);
    if (!layout) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Home Layout'));

    let list = layout.sectionList ?? [];
    const index = list.findIndex((el: any) => (el as any)._id?.toString() === sectionId);
    if (index === -1) throw new ConflictException(MSG.ERROR.NOT_FOUND('Section'));

    const removedRank = list[index].rank;
    list.splice(index, 1);

    list.forEach((el) => {
      if (el.rank > removedRank) el.rank--;
    });

    await this.repo.updateSectionList(layout._id, list);
    await this.activity.logActivity(userId, ACTIVITY.SPORT_LAYOUT_SECTION.DELETE.action, ACTIVITY.SPORT_LAYOUT_SECTION.DELETE.description);

    return { message: MSG.COMMON.DELETE('Section') };
  }

  // ---------------- IMAGE HANDLING ----------------
  private async updateSectionImages(dto: SaveHomeLayoutSectionDto, files, fileNames, layoutId) {
    const root = `uploads/layouts/home/${layoutId}`;
    const list = await this.fileUploadService.saveFilesLocally(root, files, fileNames);

    const patchImage = (target, nameKey, urlKey) => {
      const img = list.find((i) => i.name === target[nameKey]);
      if (img) target[urlKey] = img.url;
    };

    dto.heroImages?.forEach((e) => {
      patchImage(e, 'desktopImageName', 'desktopImage');
      patchImage(e, 'mobileImageName', 'mobileImage');
    });

    dto.aboutDetails?.images?.forEach((e) => patchImage(e, 'imageName', 'imageUrl'));
    dto.photos?.forEach((e) => patchImage(e, 'imageName', 'imageUrl'));
    dto.videos?.forEach((e) => patchImage(e, 'videoName', 'videoUrl'));

    if (dto.ctaDetails?.backgroundImageName) {
      const bg = list.find((i) => i.name === dto?.ctaDetails?.backgroundImageName);
      if (bg) dto.ctaDetails.backgroundImage = bg.url;
    }

    return dto;
  }
}
