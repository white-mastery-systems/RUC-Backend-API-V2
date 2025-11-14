import {
  RequestTimeoutException,
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { throwError, TimeoutError, Observable } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // const request = context.switchToHttp().getRequest();

    // if(request.url.includes('/sse')) {
    //   return next.handle(); // Skip timeout for this route
    // }

    return next.handle().pipe(
      timeout(60000), // 60 seconds timeout
      catchError((err) => {
        if (err instanceof TimeoutError) {
          return throwError(
            () => new RequestTimeoutException('Request timed out!'),
          );
        }
        return throwError(() => err);
      }),
    );
  }
}
