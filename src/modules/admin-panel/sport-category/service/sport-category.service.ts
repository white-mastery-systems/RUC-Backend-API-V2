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
  CreatePlayerFormatDto,
  CreateSportsCategoryDto,
  SportsCategoryResponseDto,
  UpdatePlayerFormatDto,
  UpdateSportsCategoryDto,
  UpdateSportsCategoryStatusDto
} from '../dto';
import { SportsCategoryRepository } from '../repository';
import { ActivityLogService } from 'src/modules/common/activity-log/service';

@Injectable()
export class SportsCategoryService {
  constructor(
    private readonly sportsCategoryRepository: SportsCategoryRepository,
    private readonly activityLogService: ActivityLogService
  ) { }

  async create(createSportsCategoryDto: CreateSportsCategoryDto, userId): Promise<StringResponseDto> {
    try {
      const { name } = createSportsCategoryDto;
      const isExists = await this.sportsCategoryRepository.findByName('', name);

      if (isExists?.length) throw new ConflictException(MSG.ERROR.CONFLICT('Sports Category'));

      const catagory = await this.sportsCategoryRepository.create(createSportsCategoryDto);
      if (!catagory) throw new ConflictException(MSG.ERROR.NOT_FOUND('Sports Category'));
      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_CATEGORY.CREATE.action,
        ACTIVITY.SPORT_CATEGORY.CREATE.description,
      );
      return { message: MSG.COMMON.CREATE('Sports Category') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async createPlayerFormat(createPlayerFormatDto: CreatePlayerFormatDto, userId): Promise<StringResponseDto> {
    try {
      const { formatName, categoryId } = createPlayerFormatDto;

      const category = await this.sportsCategoryRepository.findOne(categoryId);
      if (!category) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Category'));

      const formatList = category.playerFormats;

      if (formatList?.some((el) => el.formatName == formatName))
        throw new ConflictException(MSG.ERROR.CONFLICT('player Formats'));

      const result = await this.sportsCategoryRepository.createPlayerFormat(createPlayerFormatDto);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('player Formats'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_CATEGORY.CREATE_PLAYERFORMAT.action,
        ACTIVITY.SPORT_CATEGORY.CREATE_PLAYERFORMAT.description,
      );

      return { message: MSG.COMMON.CREATE('player Formats') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async UpdatePlayerFormat(updatePlayerFormatDto: UpdatePlayerFormatDto, userId): Promise<StringResponseDto> {
    try {
      const { formatName, categoryId, _id } = updatePlayerFormatDto;

      const category = await this.sportsCategoryRepository.findOne(categoryId);
      if (!category) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Category'));

      let formatList: any = category.playerFormats;

      const index = formatList?.findIndex((el: any) => el._id == _id);
      if (index <= -1) throw new NotFoundException(MSG.ERROR.NOT_FOUND('player Formats'));

      if (formatList?.some((el: any) => el.formatName == formatName && el._id != _id))
        throw new ConflictException(MSG.ERROR.CONFLICT('player Formats'));

      formatList[index] = updatePlayerFormatDto;

      const result = await this.sportsCategoryRepository.updatePlayerFormat(categoryId, formatList);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('player Formats'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_CATEGORY.UPDATE_PLAYERFORMAT.action,
        ACTIVITY.SPORT_CATEGORY.UPDATE_PLAYERFORMAT.description,
      );


      return { message: MSG.COMMON.CREATE('player Formats') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getAll(): Promise<ArrayResponseDto<SportsCategoryResponseDto>> {
    try {
      const catagory = await this.sportsCategoryRepository.getAll();
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Category'));
      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ONE('Sports Category'),
        plainToInstance(SportsCategoryResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<PaginatedResponseDto<SportsCategoryResponseDto>> {
    try {
      const result = await this.sportsCategoryRepository.getPaginated(listRequestDto);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Category'));
      const dataList = plainToInstance(SportsCategoryResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('Sports Category'), dataList, metaData);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async findOne(id: string): Promise<ObjectResponseDto<SportsCategoryResponseDto>> {
    try {
      const catagory = await this.sportsCategoryRepository.findOne(id);
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Category'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Sports Category'),
        plainToInstance(SportsCategoryResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async update(updateSportsCategoryDto: UpdateSportsCategoryDto, userId): Promise<ObjectResponseDto<SportsCategoryResponseDto>> {
    try {
      const { _id, name } = updateSportsCategoryDto;
      const isExists: any = await this.sportsCategoryRepository.findByName(
        _id,
        name
      );
      if (isExists?.length) throw new ConflictException(MSG.ERROR.CONFLICT('Sports Category'));

      const catagory = await this.sportsCategoryRepository.update(updateSportsCategoryDto);
      if (!catagory) throw new ConflictException(MSG.ERROR.UPDATE_ERROR('Sports Category'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_CATEGORY.UPDATE.action,
        ACTIVITY.SPORT_CATEGORY.UPDATE.description,
      );

      return new ObjectResponseDto(
        MSG.COMMON.UPDATE('Sports Category'),
        plainToInstance(SportsCategoryResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async statusUpdate(
    updateSportsCategoryStatusDto: UpdateSportsCategoryStatusDto, userId
  ): Promise<ObjectResponseDto<SportsCategoryResponseDto>> {
    try {
      const result = await this.sportsCategoryRepository.statusUpdate(updateSportsCategoryStatusDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.NOT_FOUND('Sports Category'));
      // await this.activityLogService.logActivity(
      //   userId,
      //   updateSportsCategoryStatusDto.isActive
      //     ? ACTIVITY.SPORT_CATEGORY.STATUS_CHANGE_ACTIVE.action
      //     : ACTIVITY.SPORT_CATEGORY.STATUS_CHANGE_INACTIVE.action,
      //   updateSportsCategoryStatusDto.isActive
      //     ? ACTIVITY.SPORT_CATEGORY.STATUS_CHANGE_ACTIVE.description
      //     : ACTIVITY.SPORT_CATEGORY.STATUS_CHANGE_INACTIVE.description,
      // );
      return new ObjectResponseDto(
        MSG.COMMON.STATUS_UPDATE('Sports Category'),
        plainToInstance(SportsCategoryResponseDto, result),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async delete(id: string, userId): Promise<StringResponseDto> {
    try {
      const result = await this.sportsCategoryRepository.delete(id);
      if (!result) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Sports Category'));
      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_CATEGORY.DELETE.action,
        ACTIVITY.SPORT_CATEGORY.DELETE.description,
      );
      return { message: MSG.COMMON.DELETE('Sports Category') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async deletePlayerFormat(id: string, categoryId: string, userId): Promise<StringResponseDto> {
    try {
      const category = await this.sportsCategoryRepository.findOne(categoryId);
      if (!category) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports Category'));

      let formatList: any = category.playerFormats;

      if (!formatList?.some((el: any) => el._id == id)) throw new NotFoundException(MSG.ERROR.NOT_FOUND('player Formats'));

      formatList = formatList.filter((el) => el._id != id);

      const result = await this.sportsCategoryRepository.updatePlayerFormat(categoryId, formatList);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('player Formats'));

      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.SPORT_CATEGORY.DELETE_PLAYERFORMAT.action,
        ACTIVITY.SPORT_CATEGORY.DELETE_PLAYERFORMAT.description,
      );

      return { message: MSG.COMMON.DELETE('player Formats') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }
}
