import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AdminRoles, AdminUsers, Notifications } from 'src/common/schemas';


@Injectable()
export class AdminUserRepository {
  constructor(
    @InjectModel(AdminUsers.name)
    private readonly adminUsersModel: Model<AdminUsers>,
    @InjectModel(AdminRoles.name)
    private readonly adminRolesModel: Model<AdminRoles>,
    @InjectModel(Notifications.name)
    private readonly notificationsModel: Model<Notifications>,
  ) { }

    async statusUpdate(userId, recordId): Promise<Notifications | null> {
    try {
      const notification = await this.notificationsModel.findOneAndUpdate(
        { userId: new Types.ObjectId(userId), 'list._id': recordId },
        {
          $set: { 'list.$.viewed': true },
        },
      );
      return notification;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async markAsAllRead(userId): Promise<Notifications | null> {
    try {
      const notification = await this.notificationsModel.findOneAndUpdate(
        { userId: new Types.ObjectId(userId) },
        {
          $set: { 'list.$[].viewed': true }
        },
        {
          new: true
        }
      );
      return notification;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getList(userId): Promise<Notifications | null> {
    try {
      const notification = await this.notificationsModel
        .findOne({ userId: new Types.ObjectId(userId) })
        .lean()
        .exec();
      return notification;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getPermissionBasedList(permission): Promise<AdminRoles[] | null>{
    try {
      const record = await this.adminRolesModel
      .find({
        permission: { $in: permission },
        isDeleted: false
      }, { _id: 1 }).lean().exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

   async findByRoleIds(ids): Promise<AdminRoles[] | null>{
    try {
      const record = await this.adminUsersModel
      .find({
        userRoleId: { $in: ids },
        isDeleted: false
      }, { _id: 1 }).lean().exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  // notification

   async createNotification(userId, notificationData): Promise<Notifications | null> {
    try {
      const notification = await this.notificationsModel.create({
        userId: userId,
        list: [notificationData],
      });
      return notification;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOneNotification(userId): Promise<Notifications | null> {
    try {
      const notification = await this.notificationsModel
        .findOne({ userId })
        .lean()
        .exec();
      return notification;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateNotification(userId, notificationData): Promise<Notifications | null> {
    try {
      const notification = await this.notificationsModel.findOneAndUpdate(
        { userId },
        {
          userId: userId,
          $push: { list: notificationData },
        },
      );
      return notification;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdateNotification(userId, recordId): Promise<Notifications | null> {
    try {
      const notification = await this.notificationsModel.findOneAndUpdate(
        { userId: new Types.ObjectId(userId), 'list._id': recordId },
        {
          $set: { 'list.$.viewed': true },
        },
      );
      return notification;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getListNotification(userId): Promise<Notifications | null> {
    try {
      const notification = await this.notificationsModel
        .findOne({ userId: new Types.ObjectId(userId) })
        .lean()
        .exec();
      return notification;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async markAsAllReadNotification(userId): Promise<Notifications | null> {
    try {
      const notification = await this.notificationsModel.findOneAndUpdate(
        { userId: new Types.ObjectId(userId) },
        {
          $set: { 'list.$[].viewed': true }
        },
        {
          new: true
        }
      );
      return notification;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

}
