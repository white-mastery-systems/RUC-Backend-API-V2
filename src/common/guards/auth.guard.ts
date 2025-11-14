import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AdminUsersService } from 'src/modules/auth/service';
import { MSG } from '../constants';
import { Public } from '../decorators/public.decorator'
import { Reflector } from '@nestjs/core';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private adminUsersService: AdminUsersService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authorization = request.headers.authorization; // Bearer <token>
    const token = authorization?.split(' ')[1];

    const Public = this.reflector.get<string[]>(
      'isPublic',
      context.getHandler(),
    );
    if(Public) return true

    if (!token) {
      throw new UnauthorizedException('Token not provided');
    }

    try {
      // Verify token and attach decoded data to request
      const decoded = await this.jwtService.verifyAsync(token);
      
      if (decoded.type == 'AdminUser') {
        const adminUser = await this.adminUsersService.findByIdAndSessionKey(
          decoded.id,
          decoded.sessionKey,
        );
        if (!adminUser)
          throw new UnauthorizedException(MSG.ERROR.INVALID('User'));
      }
      request.user = decoded;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
