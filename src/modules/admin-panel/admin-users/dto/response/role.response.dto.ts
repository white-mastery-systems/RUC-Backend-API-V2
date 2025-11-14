import { Exclude, Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

@Exclude() // Exclude all properties by default
export class roleResponseDto {
  @Expose()
  @ApiProperty({ description: 'Role Object ID' })
  _id: string;

  @Expose()
  @ApiProperty({ description: 'Group name' })
  name: string;

  @Expose()
  @ApiProperty({ description: 'User Count' })
  userCount: string;

  @Expose()
  @ApiProperty({ description: 'Group Status' })
  isActive: boolean;

  @Expose()
  @ApiProperty({ description: 'permission List' })
  permission: string;
}
