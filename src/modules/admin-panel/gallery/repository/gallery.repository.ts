import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { GalleryListRequestDto } from '../dto/request';
import { Gallery, Sports } from 'src/common/schemas';

@Injectable()
export class GalleryRepository {
  constructor(
    @InjectModel(Gallery.name)
    private readonly galleryModel: Model<Gallery>,
  ) { }


  async getAll() {
    try {
      return await this.galleryModel
        .find({ isDeleted: false })
        .sort({ _id: -1 })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  // async getPaginated(
  //   listRequestDto: GalleryListRequestDto
  // ): Promise<{ count: number; list: Sports[] }> {
  //   try {
  //     const query: any = {
  //       isDeleted: false,
  //     };

  //     if (listRequestDto.listType === 'active') {
  //       query.isActive = true;
  //     } else if (listRequestDto.listType === 'inactive') {
  //       query.isActive = false;
  //     }

  //     if (listRequestDto.galleryType === 'events') {
  //       query.galleryType = "events";
  //     } else if (listRequestDto.galleryType === 'sports') {
  //       query.galleryType = "sports";
  //     }

  //     if (listRequestDto.search && listRequestDto.search.trim() !== '') {
  //       query['$or'] = [
  //         { title: { $regex: listRequestDto.search, $options: 'i' } },
  //         { galleryType: { $regex: listRequestDto.search, $options: 'i' } },
  //         { description: { $regex: listRequestDto.search, $options: 'i' } },
  //       ];
  //     }

  //     const totalCount = this.galleryModel.countDocuments(query);

  //     // sort
  //     let sortQuery: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };
  //     if (listRequestDto.sort) {
  //       const [field, order] = listRequestDto.sort.split(':');
  //       if (field && ['asc', 'desc'].includes(order)) {
  //         sortQuery = {
  //           [field]: order === 'asc' ? 1 : -1,
  //           _id: order === 'asc' ? 1 : -1,
  //         };
  //       }
  //     }

  //     const List = this.galleryModel.aggregate([
  //       { $match: query },
  //       { $sort: sortQuery },
  //       { $skip: listRequestDto.skip },
  //       { $limit: listRequestDto.limit }
  //     ]);

  //     const [count, list] = await Promise.all([totalCount, List]);

  //     return { count, list };
  //   } catch (error) {
  //     throw new InternalServerErrorException(error.message);
  //   }
  // }

  async getPaginated(
    listRequestDto: GalleryListRequestDto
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
      if (listRequestDto.galleryType === 'events') {
        query.galleryType = "events";
      } else if (listRequestDto.galleryType === 'sports') {
        query.galleryType = "sports";
      }
      if (listRequestDto.search && listRequestDto.search.trim() !== '') {
        query['$or'] = [
          { title: { $regex: listRequestDto.search, $options: 'i' } },
          { galleryType: { $regex: listRequestDto.search, $options: 'i' } },
          { description: { $regex: listRequestDto.search, $options: 'i' } },
        ];
      }
      const totalCount = this.galleryModel.countDocuments(query);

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

      const List = this.galleryModel.aggregate([
        { $match: query },
        { $sort: sortQuery },
        { $skip: listRequestDto.skip },
        { $limit: listRequestDto.limit },

        // Lookup for tournaments (when galleryType = 'sports')
        {
          $lookup: {
            from: 'tournaments', // collection name in MongoDB
            let: { refId: '$refId', type: '$galleryType' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ['$_id', '$$refId'] },
                      { $eq: ['$$type', 'sports'] }
                    ]
                  }
                }
              }
            ],
            as: 'tournamentData'
          }
        },

        // Lookup for events (when galleryType = 'events')
        {
          $lookup: {
            from: 'events', // collection name in MongoDB
            let: { refId: '$refId', type: '$galleryType' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ['$_id', '$$refId'] },
                      { $eq: ['$$type', 'events'] }
                    ]
                  }
                }
              }
            ],
            as: 'eventData'
          }
        },

        // Add common field name based on galleryType
        {
          $addFields: {
            refName: {
              $cond: {
                if: { $eq: ['$galleryType', 'sports'] },
                then: { $arrayElemAt: ['$tournamentData.name', 0] },
                else: { $arrayElemAt: ['$eventData.name', 0] }
              }
            }
          }
        },

        // Remove temporary lookup arrays
        {
          $project: {
            tournamentData: 0,
            eventData: 0
          }
        }
      ]);

      const [count, list] = await Promise.all([totalCount, List]);
      return { count, list };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOneByTitle(title: string, galleryType: string, id?: string): Promise<Gallery | null> {
    try {
      const query: any = {
        title: title.trim(),
        galleryType,
      };

      // Exclude current document when updating
      if (id) {
        query._id = { $ne: new Types.ObjectId(id) };
      }

      return await this.galleryModel.findOne(query);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async createOrUpdate(createDto): Promise<Gallery | null> {
    try {
      const { _id } = createDto
      return await this.galleryModel.findOneAndUpdate(
        { _id: new Types.ObjectId(_id) }, { $set: createDto }, { new: true, upsert: true })
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id: string): Promise<Gallery | null> {
    try {
      const layout = await this.galleryModel.findOne({ _id: new Types.ObjectId(id) }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdate(id: string, isActive): Promise<Gallery | null> {
    try {
      const layout = await this.galleryModel.findOneAndUpdate({ _id: new Types.ObjectId(id) }, { $set: { isActive } }).lean().exec()
      return layout;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.galleryModel.findOneAndUpdate(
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
}
