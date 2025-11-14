import { Injectable, Logger } from '@nestjs/common';
import { Types } from 'mongoose';
import { ActivityLogRepository } from '../repository';

@Injectable()
export class ActivityLogService {

  constructor(private readonly activityLogRepository: ActivityLogRepository) {}

  async logActivity(userId: string, action: string, description?: string) {
    await this.activityLogRepository.addActivity(new Types.ObjectId(userId), action, description);
  }

  async getUserActivities(userId: string) {
    return this.activityLogRepository.getAllActivities(new Types.ObjectId(userId));
  }
}
