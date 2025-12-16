import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminRoles, AdminRolesSchema, AdminUsers, AdminUsersSchema, LoginHistory, LoginHistorySchema } from 'src/common/schemas';
import { AdminUsersController } from './controller';
import { AdminUsersService } from './service';
import { AdminUsersRepository, LoginHistoryRepository } from './repository';
import { JwtModule } from '@nestjs/jwt';
import { ActivityLogService } from '../common/activity-log/service';
import { ActivityLogModule } from '../common/activity-log/activity-log.module';
import { CommonModule } from '../common/common.module';

@Global()
@Module({
  imports: [
    // JwtModule.register({
    //   secret: 'superSecretKey',
    //   signOptions: { expiresIn: '1m' },
    // }),
    MongooseModule.forFeature([
      { name: AdminUsers.name, schema: AdminUsersSchema },
      { name: AdminRoles.name, schema: AdminRolesSchema },
      { name: LoginHistory.name, schema: LoginHistorySchema },
    ]),
    CommonModule
  ],
  controllers: [AdminUsersController],
  providers: [AdminUsersService, AdminUsersRepository, LoginHistoryRepository],
  exports: [AdminUsersService, AdminUsersRepository]
})
export class AuthModule {}
