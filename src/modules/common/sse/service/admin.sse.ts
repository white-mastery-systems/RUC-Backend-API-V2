import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { AdminUserRepository } from '../repository';
import { StringResponseDto } from 'src/common/dtos';
import { MSG } from 'src/common/constants';

@Injectable()
export class AdminSSEService {
  private userStreams = new Map<string, Subject<any>>(); // admins

  constructor(
    private readonly adminUserRepository: AdminUserRepository
  ){}

  PermissionsList = {
    application: [
      'application_view',
      'application_edit',
    ],
    report: [
      'view_reports',
      'assign_tasks'
    ]
  };

  // --- Admin ---
  private getOrCreateUserStream(userId: string): Subject<any> {
  if (!this.userStreams.has(userId)) {
    this.userStreams.set(userId, new Subject<any>());
  }
  return this.userStreams.get(userId)!; // non-null because just set
}

streamForUser(userId: string): Observable<any> {
  return this.getOrCreateUserStream(userId).asObservable();
}

  publishToUser(userId: string, event: any) {
    this.userStreams.get(userId)?.next({ data: event });
  }

  async notifyUser(userId, data, roles,){
     const userList = await this.findUserList(
      userId,
      this.PermissionsList[roles]
    );
  }

   async findUserList(userId, permission) {
      const roleList: any =
        await this.adminUserRepository.getPermissionBasedList(permission);
      let userList: any = [];
      if (roleList) {
        const ids: any = roleList.map((el) => el._id);
        userList = await this.adminUserRepository.findByRoleIds(
          ids,
        );
      }
      // const newMembers = userList.filter(id => !memberIds.includes(id._id.toString()));
      return userList;
    }

  async create(userId, updateData): Promise<StringResponseDto> {
    try {
      const record = await this.adminUserRepository.createNotification(userId, updateData);
      if (!record)
        throw new InternalServerErrorException(
          MSG.ERROR.CREATION_ERROR('notification'),
        );
      return { message: 'test' };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async saveNotifyData(userList, data) {
    console.log(userList)
    for (const user of userList) {
      const notificationData = await this.adminUserRepository.findOneNotification(user._id);
      if (notificationData) await this.adminUserRepository.updateNotification(user._id, data);
      else await this.create(user._id, data);
      this.publishToUser(user._id, data);
    }
  }
}
