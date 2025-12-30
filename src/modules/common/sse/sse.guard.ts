import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AdminUsersService } from 'src/modules/auth/service';
import { Reflector } from '@nestjs/core';
import { MSG } from 'src/common/constants';

@Injectable()
export class SseAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private adminUsersService: AdminUsersService,
    private readonly reflector: Reflector,
  ) { }

  // async canActivate(context: ExecutionContext): Promise<boolean> {
  //   const request = context.switchToHttp().getRequest();

  //   const Public = this.reflector.get<string[]>('isPublic', context.getHandler());
  //   if (Public) return true;

  //   const token =
  //     request.headers.authorization?.replace('Bearer ', '') ||
  //     request.cookies?.authToken;

  //   console.log("SSE Auth Debug:", {
  //     hasAuthHeader: !!request.headers.authorization,
  //     hasCookie: !!request.cookies?.authToken,
  //     tokenFound: !!token,
  //   });

  //   if (!token) {
  //     throw new UnauthorizedException('No auth token found');
  //   }

  //   try {
  //     const decoded = await this.jwtService.verifyAsync(token);
  //     console.log("Token decoded successfully:", { userId: decoded.id, type: decoded.type });

  //     if (decoded.type === 'AdminUser') {
  //       const adminUser = await this.adminUsersService.findByIdAndSessionKey(
  //         decoded.id,
  //         decoded.sessionKey,
  //       );
  //       console.log("Admin user lookup result:", !!adminUser);

  //       if (!adminUser) {
  //         throw new UnauthorizedException(MSG.ERROR.INVALID('User'));
  //       }
  //     }

  //     request.user = decoded;
  //     console.log("SSE Auth PASSED");
  //     return true;
  //   } catch (error) {
  //     console.error("SSE Auth FAILED:", error.message);
  //     throw new UnauthorizedException('Invalid or expired token');
  //   }
  // }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // Read ONLY query param token
    const token = request.query.token?.toString();
    if (!token) throw new UnauthorizedException("Missing token");

    try {
      const decoded = this.jwtService.verify(token);
      request.user = decoded;
      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }
}
