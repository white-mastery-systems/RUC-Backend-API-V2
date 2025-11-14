import { ApiProperty } from '@nestjs/swagger';

class PaginationMetaDto {
  @ApiProperty({ example: 100, description: 'Total number of records' })
  totalRecords: number;

  @ApiProperty({ example: 10, description: 'Number of records returned' })
  recordCount: number;

  @ApiProperty({ example: 10, description: 'Records per page' })
  recordsPerPage: number;

  @ApiProperty({ example: 10, description: 'Total pages available' })
  totalPages: number;

  @ApiProperty({ example: 1, description: 'Current page number' })
  currentPage: number;

  constructor(meta: PaginationMetaDto) {
    Object.assign(this, meta);
  }
}

class DataDto<T> {
  @ApiProperty({ isArray: true, description: 'List of records' })
  list: T[];

  @ApiProperty({
    type: () => PaginationMetaDto,
    description: 'Pagination metadata',
  })
  meta: PaginationMetaDto;

  constructor(list: T[], meta: PaginationMetaDto) {
    this.list = list;
    this.meta = new PaginationMetaDto(meta);
  }
}

export class PaginatedResponseDto<T> {
  meta(meta: any) {
    throw new Error('Method not implemented.');
  }
  @ApiProperty({ example: true, description: 'API call success status' })
  status: boolean;

  @ApiProperty({
    example: 'Request successful',
    description: 'Response message',
  })
  message: string;

  @ApiProperty({ type: () => DataDto, description: 'Paginated data' })
  data: DataDto<T>;

  constructor(message: string, list: T[], meta: PaginationMetaDto) {
    this.status = true;
    this.message = message;
    this.data = new DataDto<T>(list, meta);
  }
}
