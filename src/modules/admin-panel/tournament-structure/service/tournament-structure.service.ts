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
  CreateTournamentStructureDto,
  UpdateTournamentStructureDto,
  UpdateTournamentStructureStatusDto,
  TournamentStructureResponseDto
} from '../dto';
import { TournamentStructureRepository } from '../repository';
import { ActivityLogService } from 'src/modules/common/activity-log/service';

@Injectable()
export class TournamentStructureService {
  constructor(
    private readonly tournamentStructureRepository: TournamentStructureRepository,
    private readonly activityLogService: ActivityLogService
  ) { }

  async create(createTournamentStructureDto: CreateTournamentStructureDto, userId): Promise<StringResponseDto> {
    const { name } = createTournamentStructureDto;
    const isExists = await this.tournamentStructureRepository.findByName('', name);
    if (isExists?.length) throw new ConflictException(MSG.ERROR.CONFLICT('Tournament Structure'));

    const catagory = await this.tournamentStructureRepository.create(createTournamentStructureDto);
    if (!catagory) throw new ConflictException(MSG.ERROR.NOT_FOUND('Tournament Structure'));

    await this.activityLogService.logActivity(
  userId,
   ACTIVITY.TOURNAMENT_STRUCTURE.CREATE.action,
   ACTIVITY.TOURNAMENT_STRUCTURE.CREATE.description,
);

    return { message: MSG.COMMON.CREATE('Tournament Structure') };
  }

  async getAll(): Promise<ArrayResponseDto<TournamentStructureResponseDto>> {
    try {
      const catagory = await this.tournamentStructureRepository.getAll();
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Tournament Structure'));
      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ONE('Tournament Structure'),
        plainToInstance(TournamentStructureResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<PaginatedResponseDto<TournamentStructureResponseDto>> {
    try {
      const result = await this.tournamentStructureRepository.getPaginated(listRequestDto);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Tournament Structure'));
      const dataList = plainToInstance(TournamentStructureResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('Tournament Structure'), dataList, metaData);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async findOne(id: string): Promise<ObjectResponseDto<TournamentStructureResponseDto>> {
    try {
      const catagory = await this.tournamentStructureRepository.findOne(id);
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Tournament Structure'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Tournament Structure'),
        plainToInstance(TournamentStructureResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async update(updateTournamentStructureDto: UpdateTournamentStructureDto, userId): Promise<ObjectResponseDto<TournamentStructureResponseDto>> {
    try {
      const { _id, name } = updateTournamentStructureDto;
      const isExists: any = await this.tournamentStructureRepository.findByName(
        _id,
        name
      );
      if (isExists?.length) throw new ConflictException(MSG.ERROR.CONFLICT('Tournament Structure'));

      const catagory = await this.tournamentStructureRepository.update(updateTournamentStructureDto);
      if (!catagory) throw new ConflictException(MSG.ERROR.UPDATE_ERROR('Tournament Structure'));
      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.TOURNAMENT_STRUCTURE.UPDATE.action,
   ACTIVITY.TOURNAMENT_STRUCTURE.UPDATE.description,
);
      return new ObjectResponseDto(
        MSG.COMMON.UPDATE('Tournament Structure'),
        plainToInstance(TournamentStructureResponseDto, catagory),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async statusUpdate(
    updateTournamentStructureStatusDto: UpdateTournamentStructureStatusDto, userId
  ): Promise<ObjectResponseDto<TournamentStructureResponseDto>> {
    try {
      const result = await this.tournamentStructureRepository.statusUpdate(updateTournamentStructureStatusDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.NOT_FOUND('Tournament Structure'));
       await this.activityLogService.logActivity(
  userId,
  updateTournamentStructureStatusDto.isActive ? ACTIVITY.TOURNAMENT_STRUCTURE.STATUS_CHANGE_ACTIVE.action:ACTIVITY.TOURNAMENT_STRUCTURE.STATUS_CHANGE_INACTIVE.action,
   updateTournamentStructureStatusDto.isActive ? ACTIVITY.TOURNAMENT_STRUCTURE.STATUS_CHANGE_ACTIVE.description:ACTIVITY.TOURNAMENT_STRUCTURE.STATUS_CHANGE_INACTIVE.description,
);
      return new ObjectResponseDto(
        MSG.COMMON.STATUS_UPDATE('Tournament Structure'),
        plainToInstance(TournamentStructureResponseDto, result),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async delete(id: string, userId): Promise<StringResponseDto> {
    try {
      const result = await this.tournamentStructureRepository.delete(id);
      if (!result) throw new ConflictException(MSG.ERROR.DELETE_ERROR('Tournament Structure'));
      await this.activityLogService.logActivity(
  userId,
  ACTIVITY.TOURNAMENT_STRUCTURE.DELETE.action,
  ACTIVITY.TOURNAMENT_STRUCTURE.DELETE.description,
);
      return { message: MSG.COMMON.DELETE('Tournament Structure') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }
}
