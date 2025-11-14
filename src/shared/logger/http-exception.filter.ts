import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { FastifyReply, FastifyRequest } from 'fastify';
import { LoggerService } from 'src/shared/logger';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {}

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<FastifyReply>();
    const { method, url } = ctx.getRequest<FastifyRequest>();
    const statusCode = exception.getStatus()
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    let message: any = exception.getResponse() || 'An error occurred';
    if (message.message) message = JSON.stringify(message.message);

    const logMessage = `[${method}] ${url} ${statusCode} - ${message}`;
    this.logger.error(logMessage);

    res
      .status(statusCode)
      .send({ status: false, message, error: exception.name });
  }
}
