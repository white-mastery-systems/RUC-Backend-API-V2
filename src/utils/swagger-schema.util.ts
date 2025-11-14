import { getSchemaPath, ApiResponseOptions } from '@nestjs/swagger';
import { Type } from '@nestjs/common';

/**
 * Generates a Swagger API response schema dynamically.
 * @param parentDto - The wrapper DTO (e.g., CommonResponseDto)
 * @param childDto - The DTO inside the `data` field
 * @returns Swagger ApiResponseOptions object
 */
export function swaggerObjectResponse<T, U>(
  desc: string,
  parentDto: Type<T>,
  childDto: Type<U>,
): ApiResponseOptions {
  return {
    status: 200,
    description: desc,
    schema: {
      allOf: [
        { $ref: getSchemaPath(parentDto) },
        {
          properties: {
            data: { $ref: getSchemaPath(childDto) },
          },
        },
      ],
    },
  };
}

export function swaggerArrayResponse<T, U>(
  desc: string,
  parentDto: Type<T>,
  childDto: Type<U>,
): ApiResponseOptions {
  return {
    status: 200,
    description: desc,
    schema: {
      allOf: [
        { $ref: getSchemaPath(parentDto) },
        {
          properties: {
            data: {
              type: 'array',
              items: { $ref: getSchemaPath(childDto) },
            },
          },
        },
      ],
    },
  };
}
