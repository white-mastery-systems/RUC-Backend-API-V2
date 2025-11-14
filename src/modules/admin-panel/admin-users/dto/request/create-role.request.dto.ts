import { IsArray, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

// Define DTO for the Add Roles schema
export class createRoleRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Transform(({ value }) => value?.trim())
  @ApiProperty({ description: 'Role name' })
  name: string;

  @IsArray()
  @IsNotEmpty({ each: true })
  @ApiProperty({ description: 'permission list' })
  permission: string;
}
