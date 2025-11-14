import { Global, Module } from '@nestjs/common';
import { SSEModule } from './sse/see.module';
import { ActivityLogModule } from './activity-log/activity-log.module';

@Module({
  imports: [
    SSEModule, ActivityLogModule
  ],
  controllers: [],
  providers: [],
  exports: [SSEModule, ActivityLogModule]
})
export class CommonModule {}
