import { Module } from '@nestjs/common';
import { SSEController } from './controller';
import { AdminSSEService, SSEService } from './service';
import { AdminUserRepository } from './repository';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminRoles, AdminRolesSchema, AdminUsers, AdminUsersSchema, Notifications, NotificationsSchema } from 'src/common/schemas';
import { SseAuthGuard } from './sse.guard';



@Module({
  imports: [
    MongooseModule.forFeature([
        { name: AdminUsers.name, schema: AdminUsersSchema },
        { name: AdminRoles.name, schema: AdminRolesSchema },
        { name: Notifications.name, schema: NotificationsSchema }
      ])
  ],
  controllers: [SSEController],
  providers: [SSEService, AdminSSEService, AdminUserRepository, SseAuthGuard],
  exports: [SSEService, AdminSSEService],
})
export class SSEModule {}