import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ListRequestDto } from 'src/common/dtos';
import { Sports } from 'src/common/schemas';

import {   
  CreateSportsDto,
  UpdateSportsDto,
  UpdateSportsStatusDto 
} from '../dto';

@Injectable()
export class SportsRepository {
  constructor(
    @InjectModel(Sports.name)
    private readonly sportsModel: Model<Sports>,
  ) { }

  async findByName(
    id: string,
    name: string,
  ): Promise<Sports[] | null> {
    try {
      const query: any = {
        name: { $regex: `^${name}$`, $options: 'i' },
        isDeleted: false,
      };
      if (id) {
        query._id = { $ne: new Types.ObjectId(id) };
      }
      const result = await this.sportsModel.find(query, { _id: 1 }).lean().exec();
      return result;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async create(createSportsDto: CreateSportsDto): Promise<Sports | null> {
    try {
      return await this.sportsModel.create(createSportsDto);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll() {
    try {
      return await this.sportsModel
        .aggregate([
          {
            $match: { isDeleted: false }
          },
                    {$lookup: {
            from: "sport-layouts",
            let: { sportId: "$_id" },
            pipeline: [
              { $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$sportId", "$$sportId"] },
                      { $eq: ["$isDeleted", false] }
                    ]
                  }
                }
              }
            ],
            as: "webPage"
          }
        },
          {
            $addFields: {
              webPage: {
                $cond: {
                  if: { $gt: [{ $size: '$webPage' }, 0] },
                  then: true,
                  else: false
                }
      }
    }
  },
        ])
        .sort({ _id: -1 })
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<{ count: number; list: Sports[] }> {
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

      const totalCount = this.sportsModel.countDocuments(query);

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

      const List = this.sportsModel.aggregate([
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

  async findOne(id: string): Promise<Sports | null> {
    try {
      return await this.sportsModel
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

  async findByCateId(id: string, cateId: string): Promise<Sports | null> {
    try {
      return await this.sportsModel
        .findOne({
          _id: new Types.ObjectId(id),
          categoryId: new Types.ObjectId(cateId),
          isDeleted: false,
        })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findManyIds(ids): Promise<Sports | null> {
    try {
      return await this.sportsModel
        .findOne({
          _id: { $in: ids },
          isDeleted: false,
        })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async update(updateSportsDto: UpdateSportsDto): Promise<Sports | null> {
    try {
      const { _id } = updateSportsDto;
      const record = await this.sportsModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(_id)
        },
        { $set: { ...updateSportsDto } },
        { new: true },
      ).lean().exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdate(
    updateBranchStatusRequestDto: UpdateSportsStatusDto,
  ): Promise<Sports | null> {
    try {
      const { _id, isActive } = updateBranchStatusRequestDto;
      return await this.sportsModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(_id)
        },
        { $set: { isActive: isActive } },
        { new: true },
      );
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.sportsModel.findOneAndUpdate(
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

  async getByIds(ids, companyId: string): Promise<Sports[] | null> {
    try {
      return await this.sportsModel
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
