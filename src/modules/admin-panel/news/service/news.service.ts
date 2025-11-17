import {
  Injectable,
  HttpException,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
  BadRequestException
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  ObjectResponseDto,
  StringResponseDto,
  PaginatedResponseDto,
  ArrayResponseDto,
} from 'src/common/dtos';
import { ACTIVITY, MSG } from 'src/common/constants';
import {
  getPaginationMetadata,
  passwordHash,
  generateSessionKey,
  comparePassword
} from 'src/utils';
import { FileUploadService } from 'src/services';

import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { NewsRepository } from '../repository';
import { NewsResponseDto } from '../dto';
import { ListRequestDto } from '../dto/request/list.request.dto';

@Injectable()
export class NewsService {
  constructor(
    private newsRepository: NewsRepository,
    private fileService: FileUploadService,
    private activityLogService: ActivityLogService
  ) { }

  async create(createDto, files): Promise<StringResponseDto> {
    try {
      const { name, userId } = createDto;

      const exists = await this.newsRepository.findOneByName(name);
      if (exists) throw new ConflictException(MSG.ERROR.CONFLICT('Name'));

      if (files && files.length) {
        const rootPath = `uploads/news`;
        const result = await this.fileService.saveFilesLocally(rootPath, files, []);
        createDto.imageUrl = result[0].url;
      }

      const result = await this.newsRepository.createOrUpdate(createDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('News'));

      this.activityLogService.logActivity(
        userId,
        ACTIVITY.NEWS.CREATE.action,
        ACTIVITY.NEWS.CREATE.description);

      return { message: MSG.COMMON.CREATE('News') }

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async update(updateDto, files): Promise<StringResponseDto> {
    try {
      const { name, userId, _id } = updateDto;

      const news = await this.newsRepository.findOne(_id);
      if (!news) throw new NotFoundException(MSG.ERROR.NOT_FOUND('News'));

      const exists = await this.newsRepository.findOneByName(name, _id);
      if (exists) throw new ConflictException(MSG.ERROR.CONFLICT('Name'));

      if (files && files.length) {
        const rootPath = `uploads/news`;
        const result = await this.fileService.saveFilesLocally(rootPath, files, []);
        updateDto.imageUrl = result[0].url;
      }

      const result = await this.newsRepository.createOrUpdate(updateDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('News'));

      this.activityLogService.logActivity(
        userId,
        ACTIVITY.NEWS.UPDATE.action,
        ACTIVITY.NEWS.UPDATE.description);

      return { message: MSG.COMMON.UPDATE('News') }

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getAll(): Promise<ObjectResponseDto<NewsResponseDto[]>> {
    try {
      const list = await this.newsRepository.getAll();
      if (!list) throw new NotFoundException(MSG.ERROR.CONFLICT('News'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('News'),
        plainToInstance(NewsResponseDto, list),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto,
    userDetails
  ): Promise<PaginatedResponseDto<NewsResponseDto>> {
    try {
      const result = await this.newsRepository.getPaginated(listRequestDto, userDetails);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('News'));
      const dataList = plainToInstance(NewsResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(
        MSG.COMMON.FETCH_ALL('News'),
        dataList,
        metaData,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async findOne(id: any): Promise<ObjectResponseDto<NewsResponseDto>> {
    try {
      const news = await this.newsRepository.findOne(id);
      if (!news) throw new NotFoundException(MSG.ERROR.NOT_FOUND('News'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('News'),
        plainToInstance(NewsResponseDto, news),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async statusUpdate(id, userId): Promise<StringResponseDto> {
    try {

      const news = await this.newsRepository.findOne(id);
      if (!news) throw new ConflictException(MSG.ERROR.CONFLICT('News'));

      const result = await this.newsRepository.statusUpdate(id, !news.isActive);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('News'));

      await this.activityLogService.logActivity(
        userId,
        news.isActive ? ACTIVITY.NEWS.STATUS_CHANGE_INACTIVE.action : ACTIVITY.NEWS.STATUS_CHANGE_ACTIVE.action,
        news.isActive ? ACTIVITY.NEWS.STATUS_CHANGE_INACTIVE.description : ACTIVITY.NEWS.STATUS_CHANGE_ACTIVE.description,
      );

      return { message: MSG.COMMON.STATUS_UPDATE('News Status') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }


  async delete(id: string, userId: string): Promise<StringResponseDto> {
    try {
      const news = await this.newsRepository.delete(id);
      if (!news)
        throw new NotFoundException(MSG.ERROR.NOT_FOUND('News'));
      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.NEWS.DELETE.action,
        ACTIVITY.NEWS.DELETE.description,
      );
      return { message: MSG.COMMON.DELETE('News') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }
}
