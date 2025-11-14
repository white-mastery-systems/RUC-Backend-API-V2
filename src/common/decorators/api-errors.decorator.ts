import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
} from '@nestjs/swagger';

export const ApiErrors = () => {
  return applyDecorators(
    ApiBadRequestResponse({ description: 'Invalid request' }),
    ApiInternalServerErrorResponse({ description: 'Internal server error' }),
  );
};
