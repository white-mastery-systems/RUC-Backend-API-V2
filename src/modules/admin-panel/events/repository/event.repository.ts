import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Events } from 'src/common/schemas/event.schema';
import { ListRequestDto } from '../dto/request/list.request.dto';

@Injectable()
export class EventsRepository {
  constructor(@InjectModel(Events.name) private readonly eventsModel: Model<Events>) { }

  async findOneByName(name: string, id?: string): Promise<Events | null> {
    try {
      const query: any = {
        name: name.trim()
      };

      // Exclude current document when updating
      if (id) {
        query._id = { $ne: new Types.ObjectId(id) };
      }

      return await this.eventsModel.findOne(query);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async createOrUpdate(createDto): Promise<Events | null> {
    try {
      const { _id } = createDto
      return await this.eventsModel.findOneAndUpdate(
        { _id: new Types.ObjectId(_id) }, { $set: createDto }, { new: true, upsert: true })
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id): Promise<Events | null> {
    try {
      return await this.eventsModel.findOne(
        { _id: new Types.ObjectId(id) })
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto,
    userDetails
  ): Promise<{ count: number; list: Events[] }> {
    try {
      const query: any = { isDeleted: false };
      if (listRequestDto.listType === 'active') {
        query.isActive = true;
      } else if (listRequestDto.listType === 'inactive') {
        query.isActive = false;
      }

      if (listRequestDto.eventType === 'events') {
        query.eventType = "events";
      } else if (listRequestDto.eventType === 'sports') {
        query.eventType = "sports";
      }

      if (listRequestDto.search && listRequestDto.search.trim() !== '') {
        query['$or'] = [
          { name: { $regex: listRequestDto.search, $options: 'i' } },
          { description: { $regex: listRequestDto.search, $options: 'i' } },
        ];
      }

      const totalCount = this.eventsModel.countDocuments(query);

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

      const List = this.eventsModel.aggregate([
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

  async getAll(): Promise<Events[] | null> {
    try {
      return await this.eventsModel.aggregate([
        {
          $match:  { isDeleted: false, isActive: true }
        },
        {
  $lookup: {
    from: "event-layouts",
    let: { eventId: "$_id" },
    pipeline: [
      {
        $match: {
          $expr: {
            $and: [
              { $eq: ["$eventId", "$$eventId"] },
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
        if: { $gt: [{ $size: "$webPage" }, 0] },
        then: true,
        else: false
      }
    }
  }
}
      ]
      );
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findMany(ids): Promise<Events[] | null> {
    try {
      const record = await this.eventsModel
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
      const result = await this.eventsModel.findOneAndUpdate(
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

  async statusUpdate(id: string, isActive): Promise<Events | null> {
    try {
      const layout = await this.eventsModel.findOneAndUpdate({ _id: new Types.ObjectId(id) }, { $set: { isActive } }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}