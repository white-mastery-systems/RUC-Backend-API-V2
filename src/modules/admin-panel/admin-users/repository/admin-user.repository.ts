import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { AdminUsers } from 'src/common/schemas';
import { Model, Types } from 'mongoose';
import { ListRequestDto } from 'src/common/dtos';

import { AdminUserResponseDto, CreateAdminUserDto, UpdateAdminUserDto, UpdateUserStatusRequestDto, UpdateProfileRequestDto } from '../dto';
import { RequestStatus } from 'src/common/enums';

@Injectable()
export class AdminUserRepository {
    constructor(@InjectModel(AdminUsers.name) private readonly adminUsersModel: Model<AdminUsers>) { }

    async findByEmail(email: string): Promise<boolean> {
        try {
            const result = await this.adminUsersModel
                .findOne({email, isDeleted: false}, { _id: 1 })
                .lean()
                .exec();
            return result ? true : false;
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async create(createAdminUserDto: CreateAdminUserDto): Promise<AdminUsers | null> {
        try {
            return await this.adminUsersModel.create(createAdminUserDto);
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async getAll(userDetails) {
        try {
            return await this.adminUsersModel
                .find({ isDeleted: false, _id: { $ne: new Types.ObjectId(userDetails.id) } })
                .sort({ _id: -1 })
                .lean()
                .exec();
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async getPaginated(listRequestDto: ListRequestDto, userDetails): Promise<{ count: number; list: AdminUsers[] }> {
        try {
            const query: any = { isDeleted: false, _id: { $ne: new Types.ObjectId(userDetails.id) }  };

            if (listRequestDto.listType === 'active') {
                query.isActive = true;
            } else if (listRequestDto.listType === 'inactive') {
                query.isActive = false;
            }

            if (listRequestDto.search && listRequestDto.search.trim() !== '') {
                query['$or'] = [
                    { name: { $regex: listRequestDto.search, $options: 'i' } },
                    { email: { $regex: listRequestDto.search, $options: 'i' } },
                    { mobile: { $regex: listRequestDto.search, $options: 'i' } },
                ];
            }

            const totalCount = this.adminUsersModel.countDocuments(query);

            // sort
            let sortQuery: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };
            if (listRequestDto.sort) {
                const [field, order] = listRequestDto.sort.split(':');
                if (field && ['asc', 'desc'].includes(order)) {
                    sortQuery = {
                        [field]: order === 'asc' ? 1 : -1,
                        _id: order === 'asc' ? 1 : -1,
                    };
                }
            }

            const List = this.adminUsersModel.aggregate([
                { $match: query },
                { $sort: sortQuery },
                { $skip: listRequestDto.skip },
                { $limit: listRequestDto.limit },
            ]);

            const [count, list] = await Promise.all([totalCount, List]);

            return { count, list };
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async findOne(id: string): Promise<AdminUsers | null> {
        try {
            return await this.adminUsersModel
                .findOne({
                    _id: new Types.ObjectId(id),
                    isDeleted: false
                })
                .lean()
                .exec();
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async update(updateAdminUserDto: UpdateAdminUserDto): Promise<AdminUsers | null> {
        try {
            console.log("data repo", updateAdminUserDto)
            return await this.adminUsersModel.findOneAndUpdate(
                { _id: new Types.ObjectId(updateAdminUserDto._id) },
                { $set: updateAdminUserDto },
                { new: true, lean: true },
            ).lean();
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async statusUpdate(updateUserStatusRequestDto: UpdateUserStatusRequestDto): Promise<AdminUsers | null> {
        try {
            const { _id, isActive } = updateUserStatusRequestDto;
            return await this.adminUsersModel.findOneAndUpdate(
                { _id: new Types.ObjectId(_id) },
                { $set: { isActive: isActive } },
                { new: true, lean: true },
            ).lean();
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async delete(id: string): Promise<boolean> {
        try {
            const result = await this.adminUsersModel.findOneAndUpdate(
                { _id: new Types.ObjectId(id) },
                { $set: { isDeleted: true } },
                { new: true, lean: true }
            );
            if (!result) return false;
            return true;
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async getAllUser(): Promise<any>{
        try {
            const result = await this.adminUsersModel.aggregate([
                {
                  $group: {
                    _id: null,
                    total: { $sum: 1 },
                    accountPending: {
                      $sum: {
                        $cond: [{ $eq: ['$accountApproved', false] }, 1, 0]
                      }
                    }
                  }
                },
                {
                  $project: {
                    _id: 0,
                    total: 1,
                    accountPending: 1
                  }
                }
              ]);
              return { 
                total: result[0].total, 
                pending: result[0].accountPending
            }
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

async updatePwd(newHashPwd: string, sessionKey: string, userId: string): Promise<AdminUsers | null> {
    try {
      return await this.adminUsersModel.findOneAndUpdate(
        { _id: new Types.ObjectId(userId), isActive: true, isDeleted: false },
        { $set: { password: newHashPwd, sessionKey } }, { new: true, lean: true } 
      ).exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}