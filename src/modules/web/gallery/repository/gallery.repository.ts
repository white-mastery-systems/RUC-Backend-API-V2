import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';


import { Gallery, Tournament } from 'src/common/schemas';
import { ListRequestDto } from '../dto';

@Injectable()
export class GalleryRepository {
  constructor(
    @InjectModel(Gallery.name)
    private readonly galleryModel: Model<Gallery>,
  ) { }


async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<{ count: number; list: Gallery[] }> {
    try {
      const query: any = {
        isDeleted: false,
        isActive: true,
      };

      if (listRequestDto.galleryType != 'all') {
        query.galleryType = listRequestDto.galleryType;
      } 

      if (listRequestDto.search && listRequestDto.search.trim() !== '') {
        query['$or'] = [
          { title: { $regex: listRequestDto.search, $options: 'i' } },
          { description: { $regex: listRequestDto.search, $options: 'i' } },
          { galleryType: { $regex: listRequestDto.search, $options: 'i' } },
        ];
      }

      const totalCount = this.galleryModel.countDocuments(query);


      const List = this.galleryModel.aggregate([
        { $match: query },
        { $skip: listRequestDto.skip },
        { $limit: listRequestDto.limit },
        {
    $project: {
      title: 1,
      description: 1,
      galleryType: 1,
      coverImage: 1,
      refId: 1,
      subTitle: 1,
      date: 1,
      location: 1,
    },
  },
      ]);

      const [count, list] = await Promise.all([totalCount, List]);

      return { count, list };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  } 
  
  async findOne(id):Promise<Gallery|null>{
    try {
      return await this.galleryModel.findOne({_id: new Types.ObjectId(id), isActive: true, isDeleted: false});
    } catch(error){
      throw new InternalServerErrorException(error.message);
    }
  }
}
