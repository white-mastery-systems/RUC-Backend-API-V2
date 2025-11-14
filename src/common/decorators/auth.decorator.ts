import { SetMetadata, UseGuards, applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
} from '@nestjs/swagger';
import { AuthGuard } from '../guards';
import { PermissionsGuard } from '../guards/pemission.guard';

export const Auth = () => {
  return applyDecorators(
    SetMetadata('requiresAuth', true), // Marks route as requiring authentication
    UseGuards(AuthGuard, PermissionsGuard), // Applies authentication guard
    ApiBearerAuth(), // Adds Bearer Token authentication in Swagger
    ApiUnauthorizedResponse({
      description: 'Unauthorized - Invalid or missing token',
    }), // 401 Response
    ApiBadRequestResponse({ description: 'Invalid request' }),
    ApiInternalServerErrorResponse({ description: 'Internal server error' }),
  );
};
