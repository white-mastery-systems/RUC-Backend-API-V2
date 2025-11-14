import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ListRequestDto } from 'src/common/dtos';
import { Sports } from 'src/common/schemas';
import { HomeLayout } from 'src/common/schemas/home-layout.schema';
@Injectable()
export class HomeLayoutRepository {
  constructor(
    @InjectModel(HomeLayout.name)
    private readonly homeLayoutModel: Model<HomeLayout>,
  ) { }


  async find(): Promise<HomeLayout[] | null>{
    try {
      return await this.homeLayoutModel.find({}).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
  async createOrUpdate(createDto): Promise<HomeLayout | null> {
    try {
      const { _id, sportId } = createDto
      const layout = await this.homeLayoutModel.findOneAndUpdate(
        { _id: new Types.ObjectId(_id) },{ $set: createDto },{ new: true, upsert: true })
      return layout as HomeLayout | null;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id: string): Promise<HomeLayout | null> {
    try {
      const layout = await this.homeLayoutModel.findOne({ _id: new Types.ObjectId(id) }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOneById(id: string): Promise<HomeLayout | null> {
    try {
      const layout = await this.homeLayoutModel.findOne({  _id: new Types.ObjectId(id) }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdate(id: string, isActive): Promise<HomeLayout | null> {
    try {
      const layout = await this.homeLayoutModel.findOneAndUpdate({  _id: new Types.ObjectId(id) },{ $set: { isActive } }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.homeLayoutModel.findOneAndUpdate(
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

  async updateSectionList(id,sectionList): Promise<HomeLayout | null> {
    try {
      const layout = await this.homeLayoutModel.findOneAndUpdate(
        { _id: new Types.ObjectId(id)},
      { $set: { sectionList } }, { new: true })
      return layout as HomeLayout | null;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll() {
    try {
      return await this.homeLayoutModel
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

      const totalCount = this.homeLayoutModel.countDocuments(query);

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

      const List = this.homeLayoutModel.aggregate([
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
