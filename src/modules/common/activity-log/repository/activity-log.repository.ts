import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ActivityLog } from 'src/common/schemas';

@Injectable()
export class ActivityLogRepository {
  constructor(
    @InjectModel(ActivityLog.name)
    private readonly activityLogModel: Model<ActivityLog>,
  ) {}

  async addActivity(
    userId: Types.ObjectId,
    action: string,
    description?: string,
  ): Promise<void> {
    try {
      await this.activityLogModel.updateOne(
        { userId },
        {
          $push: {
            activities: {
              action,
              description,
              timestamp: new Date(),
            },
          },
        },
        { upsert: true },
      );
    } catch (error) {
      throw new InternalServerErrorException('Error adding activity log');
    }
  }

  async getAllActivities(userId: Types.ObjectId) {
    try {
      return await this.activityLogModel
        .findOne({ userId })
        .select('activities -_id')
        .lean();
    } catch (error) {
      throw new InternalServerErrorException('Error fetching activity logs');
    }
  }
}
