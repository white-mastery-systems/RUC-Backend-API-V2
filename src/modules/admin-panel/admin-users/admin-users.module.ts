import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminUsersController } from './controller';
import { AdminRolesService, AdminUsersService } from './service';
import { AdminRoleRepository, AdminUserRepository } from './repository';
import { FileUploadService } from 'src/services';
import {AdminRoles, AdminRolesSchema, AdminUsers, AdminUsersSchema} from 'src/common/schemas';
import { AdminRolesController } from './controller/admin-roles.controller';
import { CommonModule } from 'src/modules/common/common.module';

@Global()
@Module({
  imports: [
    CommonModule,
    MongooseModule.forFeature([
      { name: AdminUsers.name, schema: AdminUsersSchema },
      { name: AdminRoles.name, schema: AdminRolesSchema }
    ]),
  ],
  controllers: [AdminUsersController, AdminRolesController],
  providers: [FileUploadService, AdminUsersService, AdminUserRepository, AdminRolesService, AdminRoleRepository],
  exports: [FileUploadService, AdminUsersService, AdminUserRepository]
})
export class AdminUsersModule {}
