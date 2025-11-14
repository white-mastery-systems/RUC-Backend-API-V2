import { IsString, IsEmail, IsNotEmpty, IsMongoId, IsMobilePhone, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

// Create DTO
export class CreateAdminUserDto {
    @ApiProperty({ description: 'Admin user name' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ description: 'Admin user email', example: 'admin@example.com' })
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty({ description: 'Admin user password' })
    @IsOptional()
    @IsString()
    password: string;

    @ApiProperty({ description: 'Admin user mobile number' })
    @IsString()
    @IsNotEmpty()
    mobile: string;

    @IsBoolean()
    @IsNotEmpty()
    @Transform(({ value }) => {
        if (typeof value === 'boolean') return value;
        if (value === 'true') return true;
        if (value === 'false') return false;
        return undefined;
    })
    @ApiProperty({ description: 'User Status', example: true })
    isActive: boolean;

    @IsMongoId({ message: 'Invalid Id' })
    @IsNotEmpty()
    @Transform(({ value }) => value.toString())
    @ApiProperty({
        description: 'Role ID (ObjectId)',
        example: '60d5f9a2e13e4c3f8c4a7b9d',
    })
    userRoleId: string;

    createdBy?: string;
    updatedBy?: string;
    sessionKey?: string;
}

// Update DTO
export class UpdateAdminUserDto extends CreateAdminUserDto {
    @ApiProperty({
        description: 'MongoDB ObjectId of the user',
        example: '507f1f77bcf86cd799439013',
    })
    @IsMongoId()
    _id: string;
}