import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ActivityLog, ActivityLogSchema } from 'src/common/schemas';
import { ActivityLogService } from './service';
import { ActivityLogRepository } from './repository';

@Module({
  imports: [
    MongooseModule.forFeature([
        { name: ActivityLog.name, schema: ActivityLogSchema },
      ])
  ],
  controllers: [],
  providers: [ActivityLogService, ActivityLogRepository],
  exports: [ActivityLogService, ActivityLogRepository],
})
export class ActivityLogModule {}