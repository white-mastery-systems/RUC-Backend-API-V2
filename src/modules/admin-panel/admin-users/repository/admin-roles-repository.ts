import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { statusUpdateRoleRequestDto } from '../dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AdminRoles } from 'src/common/schemas';
import { LoggerService } from 'src/shared/logger';
import { ListRequestDto } from 'src/common/dtos';

@Injectable()
export class AdminRoleRepository {
  constructor(
    @InjectModel(AdminRoles.name) private readonly roleModel: Model<AdminRoles>,
  ) {}

  async findByName(roleName: string): Promise<boolean> {
    try {
      const role = await this.roleModel
        .findOne(
          {
            name: { $regex: `^${roleName}$`, $options: 'i' },
            isDeleted: false,
          },
          { _id: 1 },
        )
        .lean()
        .exec();
      if (role) return true;
      return false;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async create(details: any): Promise<AdminRoles | null> {
    try {
      return await this.roleModel.create(details);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto,
    userDetails
  ): Promise<{ count: number; list: AdminRoles[] }> {
    try {
      const query: any = { isDeleted: false };
      if (listRequestDto.listType === 'active') {
        query.isActive = true;
      } else if (listRequestDto.listType === 'inactive') {
        query.isActive = false;
      }

      if (listRequestDto.search && listRequestDto.search.trim() !== '') {
        query['$or'] = [
          { name: { $regex: listRequestDto.search, $options: 'i' } },
        ];
      }

      const totalCount = this.roleModel.countDocuments(query);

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

      const List = this.roleModel.aggregate([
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

  async findOne(id: string): Promise<AdminRoles | null> {
    try {
      const record = await this.roleModel
        .findOne({ _id: new Types.ObjectId(id), isDeleted: false })
        .lean()
        .exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findMany(ids): Promise<AdminRoles[] | null> {
    try {
      const record = await this.roleModel
        .find({ _id: { $in: ids }, isDeleted: false })
        .lean()
        .exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getPermissionBasedList(permissionList): Promise<AdminRoles[] | null> {
    try {
      const record = await this.roleModel
        .find(
          { permission: { $in: permissionList }, isDeleted: false },
          { _id: 1 },
        )
        .lean()
        .exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateUserCount(id: Types.ObjectId, type): Promise<AdminRoles | null> {
    try {
      const count = type == 'add' ? 1 : -1;
      const record = await this.roleModel
        .findByIdAndUpdate(id, { $inc: { userCount: count } })
        .exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async update(details: any): Promise<AdminRoles | null> {
    try {
      return await this.roleModel
        .findOneAndUpdate(
          { _id: new Types.ObjectId(details._id) },
          { $set: details },
          { new: true, lean: true }
        )
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdate(
    statusUpdateRoleRequestDto: statusUpdateRoleRequestDto,
  ): Promise<AdminRoles | null> {
    try {
      return await this.roleModel.findByIdAndUpdate(
        statusUpdateRoleRequestDto._id,
        {
          $set: { isActive: statusUpdateRoleRequestDto.isActive },
        },
      );
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async delete(id: string): Promise<AdminRoles | null> {
    try {
      return await this.roleModel.findByIdAndUpdate(id, {
        $set: { isDeleted: true },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll(): Promise<AdminRoles[] | null> {
    try {
      return await this.roleModel.find(
        { isDeleted: false, isActive: true },
        { _id: 1, name: 1 },
      );
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}
