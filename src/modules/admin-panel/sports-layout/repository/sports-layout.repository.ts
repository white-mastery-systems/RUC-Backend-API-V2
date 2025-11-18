import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ListRequestDto } from 'src/common/dtos';
import { Sports } from 'src/common/schemas';
import { SportsLayout } from 'src/common/schemas/sports-layouts.schema';

@Injectable()
export class SportsLayoutRepository {
  constructor(
    @InjectModel(Sports.name)
    private readonly sportsModel: Model<Sports>,
    @InjectModel(SportsLayout.name)
    private readonly SportsLayoutModel: Model<SportsLayout>,
  ) { }


  async findSport(id): Promise<Sports | null>{
    try {
      return await this.sportsModel.findOne({ _id: new Types.ObjectId(id), isActive: true, isDeleted: false }).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

async findOneBySlug(sportId: string, slugName: string, id?: string): Promise<SportsLayout | null> {
  try {
    const query: any = {
      sportId: new Types.ObjectId(sportId),
      slugName,
    };

    if (id) {
      query._id = { $ne: new Types.ObjectId(id) };
    }

    const layout = await this.SportsLayoutModel.findOne(query);
    return layout as SportsLayout | null;
  } catch (error) {
    throw new InternalServerErrorException(error.message);
  }
}
  async createOrUpdate(createDto): Promise<SportsLayout | null> {
    try {
      const { _id, sportId } = createDto
      const layout = await this.SportsLayoutModel.findOneAndUpdate(
        { _id: new Types.ObjectId(_id), sportId: new Types.ObjectId(sportId) },{ $set: createDto },{ new: true, upsert: true })
      return layout as SportsLayout | null;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(sportId: string, id: string): Promise<SportsLayout | null> {
    try {
      const layout = await this.SportsLayoutModel.findOne({ sportId: new Types.ObjectId(sportId), _id: new Types.ObjectId(id) }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOneById(id: string): Promise<SportsLayout | null> {
    try {
      const layout = await this.SportsLayoutModel.findOne({  _id: new Types.ObjectId(id) }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdate(id: string, isActive): Promise<SportsLayout | null> {
    try {
      const layout = await this.SportsLayoutModel.findOneAndUpdate({  _id: new Types.ObjectId(id) },{ $set: { isActive } }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.SportsLayoutModel.findOneAndUpdate(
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

  async updateSectionList(sportId,id,sectionList): Promise<SportsLayout | null> {
    try {
      const layout = await this.SportsLayoutModel.findOneAndUpdate(
        { sportId: new Types.ObjectId(sportId), _id: new Types.ObjectId(id)},
      { $set: { sectionList } }, { new: true })
      return layout as SportsLayout | null;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll() {
    try {
      return await this.sportsModel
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

      const totalCount = this.SportsLayoutModel.countDocuments(query);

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

      const List = this.SportsLayoutModel.aggregate([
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
}
