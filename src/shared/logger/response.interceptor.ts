import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { FastifyRequest, FastifyReply } from 'fastify';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { LoggerService } from './logger.service';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private readonly logger: LoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest<FastifyRequest>();
    const res = context.switchToHttp().getResponse<FastifyReply>();
    const startTime = Date.now();

    const logRequest = (statusCode: number) => {
      const { method, url, ip } = req;
      const userAgent = req.headers['user-agent'] || 'unknown';
      const responseTime = Date.now() - startTime;
      const UserData = (req as any).user;
      if (UserData?.email) {
        let userInfo = UserData.email;
        if (UserData?.type) userInfo += ` (${UserData.type})`;
        this.logger.http(
          `[${method}] ${url} - ${statusCode} - ${userAgent} - ${ip} - ${responseTime}ms - User: ${userInfo}`,
        );
      } else {
        this.logger.http(
          `[${method}] ${url} - ${statusCode} - ${userAgent} - ${ip} - ${responseTime}ms`,
        );
      }
    };

    return next.handle().pipe(
      map((resData) => {
        logRequest(res.statusCode);
        return {
          status: true,
          message: resData?.message || 'Success',
          data: resData?.data || null,
        };
      }),
      catchError((error) => {
        logRequest(res.statusCode);
        return throwError(() => error);
      }),
    );
  }
}
