import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { AdminUserRepository } from '../repository';
import { ObjectResponseDto, StringResponseDto } from 'src/common/dtos';
import { MSG } from 'src/common/constants';
import { adminSubscribedUsers } from './store';

@Injectable()
export class AdminSSEService {
  private userStreams = new Map<string, Subject<any>>(); // admins

  constructor(
    private readonly adminUserRepository: AdminUserRepository
  ){}

  PermissionsList = {
  dashboard: ["Dashboard:View"],

  tournament: [
    "Tournament:View",
    "Tournament:Edit",
    "Tournament:Delete",
  ],

  player: [
    "Player:View",
    "Player:Edit",
    "Player:Delete",
  ],

  score: [
    "Score:View",
    "Score:Edit",
    "Score:Delete",
  ],

  sports: [
    "Sports:View",
    "Sports:Edit",
    "Sports:Delete",
  ],

  events: [
    "Events:View",
    "Events:Edit",
    "Events:Delete",
  ],

  website: ["Website:View"],

  gallery: [
    "Gallery:View",
    "Gallery:Edit",
    "Gallery:Delete",
  ],

  user: [
    "User:View",
    "User:Edit",
    "User:Delete",
  ],

  home_Layout: [
    "Home_Layout:View",
    "Home_Layout:Edit",
    "Home_Layout:Delete",
  ],

  sports_Layout: [
    "Sports_Layout:View",
    "Sports_Layout:Edit",
    "Sports_Layout:Delete",
  ],

  events_Layout: [
    "Events_Layout:View",
    "Events_Layout:Edit",
    "Events_Layout:Delete",
  ],

  match: [
    "Match:Schedule",
    "Match:Generate",
    "Match:SelectPlayer",
    "Match:AddPlayer",
    "Match:Update",
    "Match:Start",
    "Match:PauseTime",
    "Match:ResumeTime",
    "Match:Stop",
    "Match:Score",
  ],
};

   // --- Admin ---
  private getOrCreateUserStream(userId: string): Subject<MessageEvent> {
    const subject = new Subject<MessageEvent>();

    if (!adminSubscribedUsers.has(userId)) {
      adminSubscribedUsers.set(userId, {
        count: 1,
        eventSubject: [subject], // ✅ correct name
      });
    } else {
      const existing = adminSubscribedUsers.get(userId)!;
      existing.count++;
      existing.eventSubject.push(subject); // ✅ correct name
    }

    console.log(adminSubscribedUsers.get(userId), adminSubscribedUsers.size);
    return subject;
  }

  streamForUser(userId: string): Observable<any> {
    return this.getOrCreateUserStream(userId).asObservable();
  }

  publishToUser(userId: string, event: any) {
    console.log(adminSubscribedUsers, userId.toString())
    const admin = adminSubscribedUsers.get(userId.toString());
    if (!admin) return;

    admin.eventSubject.forEach(subject => {
      subject.next({ data: event } as MessageEvent);
    });
  }


  async notifyUser(userId, data, roles,){
     const userList = await this.findUserList(
      userId,
      this.PermissionsList[roles]
    );
    this.saveNotifyData(userList, data)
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
      const newMembers = userList.filter(id => id._id.toString()!=userId);
      return newMembers;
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

    async get(userDetails): Promise<ObjectResponseDto<any>> {
    try {
      const notificationData = await this.adminUserRepository.getList(
        userDetails.id,
      );
      if (notificationData?.list?.length) {
        notificationData.list.sort((a: any, b: any) => {
          const dateA = new Date(a.createdAt).getTime();
          const dateB = new Date(b.createdAt).getTime();
          return dateB - dateA;
        });
        // notificationData?.list.sort(
        //   (a: any, b: any) =>
        //     new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        // );
      }
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ALL('notification'),
        notificationData?.list,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

    async updateStatus(userDetails, recordId): Promise<ObjectResponseDto<any>> {
    try {
      const record = await this.adminUserRepository.statusUpdate(
        userDetails.id,
        recordId,
      );
      if (!record)
        throw new InternalServerErrorException(
          MSG.ERROR.UPDATE_ERROR('notification'),
        );
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ALL('notification'),
        record?.list,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async markAsAllRead(userDetails): Promise<ObjectResponseDto<any>> {
    try {
      const record = await this.adminUserRepository.markAsAllRead(
        userDetails.id
      );
      if (!record)
        throw new InternalServerErrorException(
          MSG.ERROR.UPDATE_ERROR('notification'),
        );
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ALL('notification'),
        record?.list,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
