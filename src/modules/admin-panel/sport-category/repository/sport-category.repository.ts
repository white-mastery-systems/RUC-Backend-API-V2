import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ListRequestDto } from 'src/common/dtos';
import { SportsCategory } from 'src/common/schemas';

import {   
  CreatePlayerFormatDto,
  CreateSportsCategoryDto,
  UpdateSportsCategoryDto,
  UpdateSportsCategoryStatusDto } from '../dto';

@Injectable()
export class SportsCategoryRepository {
  constructor(
    @InjectModel(SportsCategory.name)
    private readonly sportsCategoryModel: Model<SportsCategory>,
  ) { }

  async findByName(
    branchId: string,
    name: string,
  ): Promise<SportsCategory[] | null> {
    try {
      const query: any = {
        name: { $regex: `^${name}$`, $options: 'i' },
        isDeleted: false,
      };
      if (branchId) {
        query._id = { $ne: new Types.ObjectId(branchId) };
      }
      const result = await this.sportsCategoryModel.find(query, { _id: 1 }).lean().exec();
      return result;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async create(createBranchDto: CreateSportsCategoryDto): Promise<SportsCategory | null> {
    try {
      return await this.sportsCategoryModel.create(createBranchDto);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll() {
    try {
      return await this.sportsCategoryModel
        .find({ isDeleted: false })
        .sort({ _id: -1 })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<{ count: number; list: SportsCategory[] }> {
    try {
      const query: any = {
        isDeleted: false,
      };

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

      const totalCount = this.sportsCategoryModel.countDocuments(query);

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

      const List = this.sportsCategoryModel.aggregate([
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

  async findOne(id: string): Promise<SportsCategory | null> {
    try {
      return await this.sportsCategoryModel
        .findOne({
          _id: new Types.ObjectId(id),
          isDeleted: false,
        })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

   async findByIds(ids): Promise<SportsCategory[] | null> {
    try {
      return await this.sportsCategoryModel
        .find({
          _id: { $in: ids },
          isDeleted: false,
        })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async update(updateBranchDto: UpdateSportsCategoryDto): Promise<SportsCategory | null> {
    try {
      const { _id } = updateBranchDto;
      const record = await this.sportsCategoryModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(_id)
        },
        { $set: { ...updateBranchDto } },
        { new: true },
      ).lean().exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

    async createPlayerFormat(createPlayerFormatDto: CreatePlayerFormatDto): Promise<SportsCategory | null> {
    try {
      const { categoryId } = createPlayerFormatDto;
      const record = await this.sportsCategoryModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(categoryId)
        },
        { $push: { playerFormats: createPlayerFormatDto } },
        { new: true },
      ).lean().exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updatePlayerFormat(categoryId, formatList): Promise<SportsCategory | null> {
    try {
      const record = await this.sportsCategoryModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(categoryId)
        },
        { $set: { playerFormats: formatList } },
        { new: true },
      ).lean().exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdate(
    updateBranchStatusRequestDto: UpdateSportsCategoryStatusDto,
  ): Promise<SportsCategory | null> {
    try {
      const { _id, isActive } = updateBranchStatusRequestDto;
      return await this.sportsCategoryModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(_id)
        },
        { $set: { isActive: isActive } },
        { new: true, lean: true },
      );
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.sportsCategoryModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(id)
        },
        { $set: { isDeleted: true } },
      );
      if (!result) return false;
      return true;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getByIds(ids, companyId: string): Promise<SportsCategory[] | null> {
    try {
      return await this.sportsCategoryModel
        .find({
          _id: { $in: ids },
          companyId: new Types.ObjectId(companyId),
          isDeleted: false,
        })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}
