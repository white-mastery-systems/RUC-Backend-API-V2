import { Exclude, Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

@Exclude() // Exclude all properties by default
export class ProfileResponseDto {
    @Expose()
    @ApiProperty({
        description: 'User Object ID',
        example: '6384e6d9e99a875a71b44d56',
    })
    _id: string;

    @Expose()
    @ApiProperty({
        description: 'User Role ID',
        example: '6384e6d9e99a875a71b44d56',
    })
    userRoleId: string;

    @Expose()
    @ApiProperty({ description: 'User name', example: 'John Doe' })
    name: string;

    @Expose()
    @ApiProperty({ description: 'Email', example: 'john.doe@example.com' })
    email: string;

    @Expose()
    @ApiProperty({ description: 'Password', example: 'test@123' })
    password: string;

    @Expose()
    @ApiProperty({ description: 'Mobile Number', example: '9876543210' })
    mobile: string;

    @Expose()
    @ApiProperty({ description: 'User Status', example: true })
    isActive: string;

    @Expose()
    @ApiProperty({ description: 'profile image', example: true })
    profile: string;
}
