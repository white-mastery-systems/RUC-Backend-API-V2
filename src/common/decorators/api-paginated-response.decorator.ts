import { applyDecorators, Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';

export const ApiPaginatedResponse = <TModel extends Type>(
  model: TModel,
  description: string,
) => {
  return applyDecorators(
    ApiExtraModels(model),
    ApiOkResponse({
      description,
      schema: {
        allOf: [
          {
            properties: {
              status: {
                type: 'boolean',
                example: true,
              },
              message: {
                type: 'string',
              },
              data: {
                type: 'object',
                properties: {
                  list: {
                    type: 'array',
                    items: { $ref: getSchemaPath(model) },
                  },
                  meta: {
                    type: 'object',
                    properties: {
                      totalRecords: { type: 'number', example: 100 },
                      recordCount: { type: 'number', example: 10 },
                      recordsPerPage: { type: 'number', example: 10 },
                      totalPages: { type: 'number', example: 10 },
                      currentPage: { type: 'number', example: 1 },
                    },
                  },
                },
              },
            },
          },
        ],
      },
    }),
  );
};
