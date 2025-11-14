import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Types } from 'mongoose';

// Response DTO
export class AdminUserResponseDto {
    @ApiProperty({ description: 'Admin user ID' })
    _id: string;

    @ApiProperty({ description: 'Admin user name' })
    name: string;

    @ApiProperty({ description: 'Admin user email' })
    email: string;

    @ApiProperty({ description: 'Admin user mobile number' })
    mobile: string;

    @ApiProperty({ description: 'Active status of admin user' })
    isActive: boolean;

    @ApiPropertyOptional({ description: 'User profile URL' })
    profile?: string;

    @ApiProperty({ description: 'Creator admin user ID' })
    createdBy: Types.ObjectId;

    @ApiProperty({ description: 'Creation date' })
    createdAt: Date;

    @ApiProperty({ description: 'Last update date' })
    updatedAt: Date;

}
