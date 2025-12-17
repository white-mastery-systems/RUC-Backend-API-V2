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
import { ACTIVITY, MSG, NOTIFICATION_TEXT } from 'src/common/constants';
import { getPaginationMetadata } from 'src/utils';

import {
  CreateSportsDto,
  UpdateSportsDto,
  UpdateSportsStatusDto,
  SportsResponseDto
} from '../dto';
import { SportsRepository } from '../repository';
import { SportsCategoryRepository } from '../../sport-category/repository';
import { TournamentStructureRepository } from '../../tournament-structure/repository';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { AdminSSEService } from 'src/modules/common/sse/service';

@Injectable()
export class SportsService {
  constructor(
    private readonly sportsRepository: SportsRepository,
    private readonly sportsCategoryRepository: SportsCategoryRepository,
    private readonly tournamentStructureRepository: TournamentStructureRepository,
    private readonly activityLogService: ActivityLogService,
    private readonly adminSSEService: AdminSSEService
  ) { }

  async create(createSportsDto: CreateSportsDto, userId, userName): Promise<StringResponseDto> {
    try {
      let { name, tournamentFormats, categoryId } = createSportsDto;

      const namePromise = await this.sportsRepository.findByName('', name);

      const categoryExists = this.sportsCategoryRepository.findOne(categoryId);

      tournamentFormats = [...new Set(tournamentFormats)];
      createSportsDto.tournamentFormats = tournamentFormats;

      const formatExists = this.tournamentStructureRepository.findByIds(tournamentFormats);

      const [nameExists, category, format] = await Promise.all([namePromise, categoryExists, formatExists]);

      if (nameExists?.length) throw new ConflictException(MSG.ERROR.CONFLICT('Sport'));

      if (!category) throw new ConflictException(MSG.ERROR.NOT_FOUND('Invalid Sport Category'));

      if (format && format.length != tournamentFormats.length ) throw new ConflictException(MSG.ERROR.NOT_FOUND('Invalid Tournament Format'));
      
      const catagory = await this.sportsRepository.create(createSportsDto);

      if (!catagory) throw new ConflictException(MSG.ERROR.NOT_FOUND('Sports'));

      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.SPORT_MANAGEMENT.CREATE.action,
  ACTIVITY.SPORT_MANAGEMENT.CREATE.description,
);

this.adminSSEService.notifyUser(
                    userId,
                    { message:NOTIFICATION_TEXT.SPORT_MANAGEMENT.CREATE(userName, name)}, 'sports'
                  );

      return { message: MSG.COMMON.CREATE('Sports') };
    } catch (error) {
     if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getAll(): Promise<ArrayResponseDto<SportsResponseDto>> {
    try {
      const catagory = await this.sportsRepository.getAll();
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));
      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ONE('Sports'),
        plainToInstance(SportsResponseDto, catagory),
      );
    } catch (error) {
     if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<PaginatedResponseDto<SportsResponseDto>> {
    try {
      const result = await this.sportsRepository.getPaginated(listRequestDto);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));
      const dataList = plainToInstance(SportsResponseDto, result.list);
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

  async findOne(id: string): Promise<ObjectResponseDto<SportsResponseDto>> {
    try {
      const catagory = await this.sportsRepository.findOne(id);
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Sports'),
        plainToInstance(SportsResponseDto, catagory),
      );
    } catch (error) {
     if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async update(updateSportsDto: UpdateSportsDto, userId, userName): Promise<ObjectResponseDto<SportsResponseDto>> {
    try {
      const { _id, name, categoryId, tournamentFormats } = updateSportsDto;
      const existingSport: any = await this.sportsRepository.findOne(
        _id
      );
      if (!existingSport) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));

      const promises: any = [];

      // Name check (only if changed)
      if (name && name !== existingSport.name) {
        promises.push(this.sportsRepository.findByName(_id, name));
      } else {
        promises.push(Promise.resolve(null));
      }

      
      if (categoryId && categoryId !== existingSport.categoryId.toString()) {
        promises.push(this.sportsCategoryRepository.findOne(categoryId));
      } else {
        promises.push(Promise.resolve(existingSport.categoryId));
      }

      let uniqueFormats: string[] | null = null;
      if (tournamentFormats) {
        uniqueFormats = [...new Set(tournamentFormats)];
        updateSportsDto.tournamentFormats = uniqueFormats;
        promises.push(this.tournamentStructureRepository.findByIds(uniqueFormats));
      } else {
        promises.push(Promise.resolve([]));
      }
      const [nameExists, category, format] = await Promise.all(promises);
      if (categoryId && !category) throw new ConflictException(MSG.ERROR.NOT_FOUND('Invalid Sport Category'));
      if (nameExists?.length) throw new ConflictException(MSG.ERROR.CONFLICT('Sport'));
      if (uniqueFormats && format.length !== uniqueFormats.length)
        throw new ConflictException(MSG.ERROR.NOT_FOUND('Invalid Tournament Format'))

      const sport = await this.sportsRepository.update(updateSportsDto);
      if (!sport) throw new ConflictException(MSG.ERROR.UPDATE_ERROR('Sports'));

       this.activityLogService.logActivity(
  userId,
  ACTIVITY.SPORT_MANAGEMENT.UPDATE.action,
  ACTIVITY.SPORT_MANAGEMENT.UPDATE.description,
);

this.adminSSEService.notifyUser(
                    userId,
                    { message:NOTIFICATION_TEXT.SPORT_MANAGEMENT.UPDATE(userName, name)}, 'sports'
                  );

      return new ObjectResponseDto(
        MSG.COMMON.UPDATE('Sports'),
        plainToInstance(SportsResponseDto, sport),
      );
    } catch (error) {
     if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async statusUpdate(
    updateSportsStatusDto: UpdateSportsStatusDto, userId, userName
  ): Promise<ObjectResponseDto<SportsResponseDto>> {
    try {
      const result = await this.sportsRepository.statusUpdate(updateSportsStatusDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.NOT_FOUND('Sports'));
       this.activityLogService.logActivity(
  userId,
  updateSportsStatusDto.isActive ? ACTIVITY.SPORT_MANAGEMENT.STATUS_CHANGE_ACTIVE.action : ACTIVITY.SPORT_MANAGEMENT.STATUS_CHANGE_INACTIVE.action,
  updateSportsStatusDto.isActive ? ACTIVITY.SPORT_MANAGEMENT.STATUS_CHANGE_ACTIVE.description : ACTIVITY.SPORT_MANAGEMENT.STATUS_CHANGE_INACTIVE.description,
);                   this.adminSSEService.notifyUser(
                    userId,
                    { message:NOTIFICATION_TEXT.SPORT_MANAGEMENT.UPDATE(userName, result.name)}, 'sports'
                  );
      return new ObjectResponseDto(
        MSG.COMMON.STATUS_UPDATE('Sports'),
        plainToInstance(SportsResponseDto, result),
      );
    } catch (error) {
     if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async delete(id: string, userId, userName): Promise<StringResponseDto> {
    try {
      const result = await this.sportsRepository.delete(id);
      if (!result) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Sports'));
       this.activityLogService.logActivity(
  userId,
  ACTIVITY.SPORT_MANAGEMENT.DELETE.action,
  ACTIVITY.SPORT_MANAGEMENT.DELETE.description,
);

        this.adminSSEService.notifyUser(
                    userId,
                    { message:NOTIFICATION_TEXT.SPORT_MANAGEMENT.DELETE(userName, '')}, 'sports'
                  );
      return { message: MSG.COMMON.DELETE('Sports') };
    } catch (error) {
     if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }
}
