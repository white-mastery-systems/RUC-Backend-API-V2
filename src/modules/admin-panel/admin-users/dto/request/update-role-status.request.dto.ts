import { IsNotEmpty, IsBoolean, IsMongoId } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

// Define DTO for the Add Roles schema
export class statusUpdateRoleRequestDto {
  @IsMongoId({ message: 'Invalid id' })
  @IsNotEmpty()
  @Transform(({ value }) => value.toString())
  @ApiProperty({
    description: 'Role ID (ObjectId)',
    example: '60d5f9a2e13e4c3f8c4a7b9d',
  })
  _id: string;

  @IsBoolean()
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    if (value === 'true') return true;
    if (value === 'false') return false;
    return undefined;
  })
  @ApiProperty({ description: 'Role Status', example: true })
  isActive: boolean;
}
