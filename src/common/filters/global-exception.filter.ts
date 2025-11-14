import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(GlobalExceptionFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<FastifyReply>();
        const request = ctx.getRequest();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Something went wrong. Please try again later.';

        if (exception instanceof HttpException) {
            status = exception.getStatus();
            const errorResponse = exception.getResponse();

            // Handle different types of error responses
            if (typeof errorResponse === 'string') {
                // Simple string message (like "Invalid Password")
                message = errorResponse;
            } else if (typeof errorResponse === 'object' && errorResponse !== null) {
                // Object response (like validation errors)
                const errorObj = errorResponse as any;

                if (Array.isArray(errorObj.message)) {
                    // Handle validation errors array
                    message = errorObj.message;
                } else if (typeof errorObj.message === 'string') {
                    // Handle single message in object
                    message = errorObj.message;
                } else if (errorObj.error) {
                    // Fallback to error field
                    message = errorObj.error;
                }
            }

            // Optional: Filter sensitive errors
            // For production, you might want to hide certain internal errors
            if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
                message = 'Something went wrong. Please try again later.';
            }
        }

        // Log the detailed error internally
        this.logger.error(
            `Error occurred at ${request.method} ${request.url}`,
            exception instanceof Error ? exception.stack : JSON.stringify(exception),
        );

        // Send the actual error message to the client (Fastify syntax)
        response.status(status).send({
            status: false,
            message,
            error: exception instanceof HttpException ? exception.constructor.name : 'InternalServerError',
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
        });
    }
}