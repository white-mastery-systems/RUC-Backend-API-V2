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
  ArrayResponseDto
} from 'src/common/dtos';
import { ACTIVITY, MSG, NOTIFICATION_TEXT } from 'src/common/constants';
import {
  getPaginationMetadata,
  passwordHash,
  generateSessionKey,
  comparePassword
} from 'src/utils';
import { FileUploadService } from 'src/services';

import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { EventsRepository } from '../repository';
import { EventResponseDto } from '../dto';
import { ListRequestDto } from '../dto/request/list.request.dto';
import { AdminSSEService } from 'src/modules/common/sse/service';

@Injectable()
export class EventsService {
  constructor(
    private eventsRepository: EventsRepository,
    private fileService: FileUploadService,
    private activityLogService: ActivityLogService,
    private adminSSEService: AdminSSEService
  ) { }

  async create(createDto, files, userName): Promise<StringResponseDto> {
    try {
      const { name, userId } = createDto;

      const exists = await this.eventsRepository.findOneByName(name);
      if (exists) throw new ConflictException(MSG.ERROR.CONFLICT('Name'));

      if (files && files.length) {
        const rootPath = `uploads/events`;
        const result = await this.fileService.saveFilesLocally(rootPath, files, []);
        createDto.imageUrl = result[0].url;
      }

      const result = await this.eventsRepository.createOrUpdate(createDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Event'));

      this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT.CREATE.action,
        ACTIVITY.EVENT.CREATE.description);

          this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT.CREATE(userName, result.name ?? '')}, 'events'
          );


      return { message: MSG.COMMON.CREATE('Event') }

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async update(updateDto, files, userName): Promise<StringResponseDto> {
    try {
      const { name, userId, _id } = updateDto;

      const event = await this.eventsRepository.findOne(_id);
      if (!event) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));

      const exists = await this.eventsRepository.findOneByName(name, _id);
      if (exists) throw new ConflictException(MSG.ERROR.CONFLICT('Name'));

      if (files && files.length) {
        const rootPath = `uploads/events`;
        const result = await this.fileService.saveFilesLocally(rootPath, files, []);
        updateDto.imageUrl = result[0].url;
      }

      const result = await this.eventsRepository.createOrUpdate(updateDto);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('Event'));

      this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT.UPDATE.action,
        ACTIVITY.EVENT.UPDATE.description);

                  this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT.UPDATE(userName, result.name ?? '')}, 'events'
          );

      return { message: MSG.COMMON.UPDATE('Event') }

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getAll(): Promise<ObjectResponseDto<EventResponseDto[]>> {
    try {
      const list = await this.eventsRepository.getAll();
      if (!list) throw new NotFoundException(MSG.ERROR.CONFLICT('Event'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Event'),
        plainToInstance(EventResponseDto, list),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto,
    userDetails
  ): Promise<PaginatedResponseDto<EventResponseDto>> {
    try {
      const result = await this.eventsRepository.getPaginated(listRequestDto, userDetails);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));
      const dataList = plainToInstance(EventResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(
        MSG.COMMON.FETCH_ALL('Event'),
        dataList,
        metaData,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async findOne(id: any): Promise<ObjectResponseDto<EventResponseDto>> {
    try {
      const event = await this.eventsRepository.findOne(id);
      if (!event) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Event'),
        plainToInstance(EventResponseDto, event),
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }

  async statusUpdate(id, userId, userName): Promise<StringResponseDto> {
    try {

      const events = await this.eventsRepository.findOne(id);
      if (!events) throw new ConflictException(MSG.ERROR.CONFLICT('Events'));

      const result = await this.eventsRepository.statusUpdate(id, !events.isActive);
      if (!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Events'));

      this.activityLogService.logActivity(
        userId,
        events.isActive ? ACTIVITY.EVENT.STATUS_CHANGE_INACTIVE.action : ACTIVITY.EVENT.STATUS_CHANGE_ACTIVE.action,
        events.isActive ? ACTIVITY.EVENT.STATUS_CHANGE_INACTIVE.description : ACTIVITY.EVENT.STATUS_CHANGE_ACTIVE.description,
      );

      this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT.UPDATE(userName, result.name ?? '')}, 'events'
          );

      return { message: MSG.COMMON.STATUS_UPDATE('Event Status') };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }


  async delete(id: string, userId: string, userName): Promise<StringResponseDto> {
    try {
      const result = await this.eventsRepository.delete(id);
      if (!result)
        throw new NotFoundException(MSG.ERROR.NOT_FOUND('Event'));
      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.EVENT.DELETE.action,
        ACTIVITY.ROLE.DELETE.description,
      );
            this.adminSSEService.notifyUser(
            userId,
            { message:NOTIFICATION_TEXT.EVENT.DELETE(userName,'')}, 'events'
          );
      return { message: MSG.COMMON.DELETE('Event') };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error.message || 'Internal server error');
    }
  }
}
