import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { Reflector } from '@nestjs/core';
// import { InternalService } from 'src/modules/auth/service';
import { CacheService } from 'src/shared/cache/cache.service';
import { AdminUsersService } from 'src/modules/auth/service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly adminUsersService: AdminUsersService,
    private readonly cacheService: CacheService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.get<string[]>(
      PERMISSIONS_KEY,
      context.getHandler(),
    );
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true; // No permissions required, allow access
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user; // Extracted from JWT token
    let permissionList: string[] = await this.cacheService.getCache(
      user.userRoleId,
    );
    if (!permissionList) {
      const roleDetails: any = await this.adminUsersService.getUserRoleData(
        user.userRoleId,
      );
      if (!roleDetails || !roleDetails.permission?.length)
        throw new ForbiddenException('Access denied');
      permissionList = roleDetails.permission;
      await this.cacheService.setCache(user.userRoleId, permissionList);
    }  
    const hasPermission = requiredPermissions.every((permission) =>
      permissionList.includes(permission),
    );

    if (!hasPermission) {
      throw new ForbiddenException('Access denied: Insufficient permissions');
    }
    return true;
  }
}
