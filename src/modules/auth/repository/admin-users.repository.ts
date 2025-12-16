import {
    Injectable,
    InternalServerErrorException,
    UnprocessableEntityException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { AdminRoles, AdminUsers } from 'src/common/schemas';
import { Model, Types } from 'mongoose';
import { LoggerService } from 'src/shared/logger';
import { MSG } from 'src/common/constants';

@Injectable()
export class AdminUsersRepository {
    constructor(
        @InjectModel(AdminUsers.name) private readonly adminUser: Model<AdminUsers>,
        @InjectModel(AdminRoles.name) private readonly adminRoles: Model<AdminRoles>,
        private readonly logger: LoggerService
    ) { }

    async findByEmail(email: string): Promise<AdminUsers | null> {
        try {
            return await this.adminUser
                .findOne({ email, isDeleted: false })
                .lean()
                .exec();
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async otpUpdate(updateData: any): Promise<AdminUsers> {
        try {
            const { _id, resetToken, resetTokenExpiry } = updateData;
            const user = await this.adminUser
                .findByIdAndUpdate(
                    _id,
                    {
                        $set: { resetToken, resetTokenExpiry },
                        $unset: { otp: '', forgotRequestAt: '' },
                    },
                    { new: true },
                )
                .lean()
                .exec();
            if (!user)
                throw new UnprocessableEntityException(MSG.ERROR.INVALID('User'));
            return user;
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async tokenVerify(token: string): Promise<AdminUsers | null> {
        try {
            return await this.adminUser.findOne({
                resetToken: token,
                isDeleted: false,
            });
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async findOneAndUpdate(setData: {
        _id: string;
        password: string;
    }): Promise<boolean> {
        try {
            const user = await this.adminUser
                .findByIdAndUpdate(setData._id, {
                    $set: { password: setData.password },
                    $unset: { resetToken: '', resetTokenExpiry: '' },
                })
                .lean()
                .exec();
            return true;
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async updateForgotRequest(
        recordId: Types.ObjectId,
        otp: number,
    ): Promise<AdminUsers> {
        try {
            const user = await this.adminUser
                .findByIdAndUpdate(
                    recordId,
                    { $set: { forgotRequestAt: new Date(), otp } },
                    { new: true },
                )
                .lean()
                .exec();
            if (!user)
                throw new UnprocessableEntityException(MSG.ERROR.INVALID('User'));
            return user;
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

     async findByIdAndSessionkey(id: string, sessionKey: string): Promise<AdminUsers | null> {
        try {
            return await this.adminUser
                .findOne({ _id: id, isDeleted: false, sessionKey })
                .lean()
                .exec();
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async getUserRoleData(roleId): Promise<AdminRoles | null> {
    try {
      const user = await this.adminRoles.findOne({ _id: roleId }).lean().exec();
      return user;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}