import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { News } from 'src/common/schemas';
import { ListRequestDto } from '../dto/request/list.request.dto';

@Injectable()
export class NewsRepository {
  constructor(@InjectModel(News.name) private readonly newsModel: Model<News>) { }

  async findOneByName(name: string, id?: string): Promise<News | null> {
    try {
      const query: any = {
        name: name.trim()
      };

      // Exclude current document when updating
      if (id) {
        query._id = { $ne: new Types.ObjectId(id) };
      }

      return await this.newsModel.findOne(query);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async createOrUpdate(createDto): Promise<News | null> {
    try {
      const { _id } = createDto
      return await this.newsModel.findOneAndUpdate(
        { _id: new Types.ObjectId(_id) }, { $set: createDto }, { new: true, upsert: true })
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id): Promise<News | null> {
    try {
      return await this.newsModel.findOne(
        { _id: new Types.ObjectId(id) })
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto,
    userDetails
  ): Promise<{ count: number; list: News[] }> {
    try {
      const query: any = { isDeleted: false };

      if (listRequestDto.listType != 'all') {
        query.newsType = listRequestDto.listType;
      } 

      if (listRequestDto.search && listRequestDto.search.trim() !== '') {
        query['$or'] = [
          { name: { $regex: listRequestDto.search, $options: 'i' } },
        ];
      }

      const totalCount = this.newsModel.countDocuments(query);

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

      const List = this.newsModel.aggregate([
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

  async getAll(): Promise<News[] | null> {
    try {
      return await this.newsModel.find(
        { isDeleted: false, isActive: true },
        { _id: 1, name: 1 },
      );
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findMany(ids): Promise<News[] | null> {
    try {
      const record = await this.newsModel
        .find({ _id: { $in: ids }, isDeleted: false })
        .lean()
        .exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.newsModel.findOneAndUpdate(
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

  async statusUpdate(id: string, isActive): Promise<News | null> {
    try {
      const layout = await this.newsModel.findOneAndUpdate({ _id: new Types.ObjectId(id) }, { $set: { isActive } }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}