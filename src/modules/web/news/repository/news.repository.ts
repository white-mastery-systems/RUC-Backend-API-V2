import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';


import { Gallery, News, Tournament } from 'src/common/schemas';
import { ListRequestDto } from '../dto';

@Injectable()
export class NewsRepository {
  constructor(
    @InjectModel(News.name)
    private readonly newsModel: Model<News>,
  ) { }


async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<{ count: number; list: Gallery[] }> {
    try {
      const query: any = {
        isDeleted: false,
        isActive: true,
      };

      if (listRequestDto.listType != 'all') {
        query.newsType = listRequestDto.listType;
      } 

      if (listRequestDto.search && listRequestDto.search.trim() !== '') {
        query['$or'] = [
          { title: { $regex: listRequestDto.search, $options: 'i' } },
          { description: { $regex: listRequestDto.search, $options: 'i' } },
          { galleryType: { $regex: listRequestDto.search, $options: 'i' } },
        ];
      }

      const totalCount = this.newsModel.countDocuments(query);


      const List = this.newsModel.aggregate([
        { $match: query },
        { $skip: listRequestDto.skip },
        { $limit: listRequestDto.limit }
      ]);

      const [count, list] = await Promise.all([totalCount, List]);

      return { count, list };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  } 
  
  async findOne(id):Promise<Gallery|null>{
    try {
      return await this.newsModel.findOne({_id: new Types.ObjectId(id), isActive: true, isDeleted: false});
    } catch(error){
      throw new InternalServerErrorException(error.message);
    }
  }
}
