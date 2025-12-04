import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ListRequestDto } from 'src/common/dtos';
import { Events } from 'src/common/schemas/event.schema';
import { EventsLayout } from 'src/common/schemas/events-layout.schema';

@Injectable()
export class EventLayoutRepository {
  constructor(
    @InjectModel(Events.name)
    private readonly eventModel: Model<Events>,
    @InjectModel(EventsLayout.name)
    private readonly eventsLayoutModel: Model<EventsLayout>,
  ) { }


  async findEvent(id): Promise<Events | null>{
    try {
      return await this.eventModel.findOne({ _id: new Types.ObjectId(id), isActive: true, isDeleted: false }).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

async findOneBySlug(eventId: string, slugName: string, id?: string): Promise<EventsLayout | null> {
  try {
    const query: any = {
      slugName, isDeleted: false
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

  async findOne(eventId: string, id: string): Promise<EventsLayout | null> {
    try {
      const layout = await this.eventsLayoutModel.findOne({ eventId: new Types.ObjectId(eventId), _id: new Types.ObjectId(id) }).lean().exec()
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

  async updateSectionList(eventId,id,sectionList): Promise<EventsLayout | null> {
    try {
      const layout = await this.eventsLayoutModel.findOneAndUpdate(
        { eventId: new Types.ObjectId(eventId), _id: new Types.ObjectId(id)},
      { $set: { sectionList } }, { new: true })
      return layout as EventsLayout | null;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll() {
    try {
      return await this.eventsLayoutModel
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
  ): Promise<{ count: number; list: EventsLayout[] }> {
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
          { slugName: { $regex: listRequestDto.search, $options: 'i' } },
          { description: { $regex: listRequestDto.search, $options: 'i' } },
        ];
      }

      const totalCount = this.eventsLayoutModel.countDocuments(query);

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

      const List = this.eventsLayoutModel.aggregate([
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
