import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ListRequestDto } from 'src/common/dtos';
import { EventsLayout, Sports } from 'src/common/schemas';

@Injectable()
export class EventLayoutRepository {
  constructor(
    @InjectModel(Event.name)
    private readonly eventModel: Model<Event>,
    @InjectModel(EventsLayout.name)
    private readonly eventsLayoutModel: Model<EventsLayout>,
  ) { }


  async findSport(id): Promise<Event | null>{
    try {
      return await this.eventModel.findOne({ _id: new Types.ObjectId(id), isActive: true, isDeleted: false }).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

async findOneBySlug(eventId: string, slugName: string, id?: string): Promise<EventsLayout | null> {
  try {
    const query: any = {
      eventId: new Types.ObjectId(eventId),
      slugName,
    };

    if (id) {
      query._id = { $ne: new Types.ObjectId(id) };
    }

    const layout = await this.eventsLayoutModel.findOne(query);
    return layout as EventsLayout | null;
  } catch (error) {
    throw new InternalServerErrorException(error.message);
  }
}

  async createOrUpdate(createDto): Promise<EventsLayout | null> {
    try {
      const { _id, eventId } = createDto
      const layout = await this.eventsLayoutModel.findOneAndUpdate(
        { _id: new Types.ObjectId(_id), eventId: new Types.ObjectId(eventId) },{ $set: createDto },{ new: true, upsert: true })
      return layout as EventsLayout | null;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id: string): Promise<EventsLayout | null> {
    try {
      const layout = await this.eventsLayoutModel.findOne({ _id: new Types.ObjectId(id) }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOneById(id: string): Promise<EventsLayout | null> {
    try {
      const layout = await this.eventsLayoutModel.findOne({  _id: new Types.ObjectId(id) }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdate(id: string, isActive): Promise<EventsLayout | null> {
    try {
      const layout = await this.eventsLayoutModel.findOneAndUpdate({  _id: new Types.ObjectId(id) },{ $set: { isActive } }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.eventsLayoutModel.findOneAndUpdate(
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

  async updateSectionList(id,sectionList): Promise<EventsLayout | null> {
    try {
      const layout = await this.eventsLayoutModel.findOneAndUpdate(
        { _id: new Types.ObjectId(id)},
      { $set: { sectionList } }, { new: true })
      return layout as EventsLayout | null;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll() {
    try {
      return await this.eventModel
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
  ): Promise<{ count: number; list: Event[] }> {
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

      const totalCount = this.eventModel.countDocuments(query);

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

      const List = this.eventModel.aggregate([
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
