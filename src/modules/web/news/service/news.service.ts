import {
  Injectable,
  HttpException,
  NotFoundException,
  InternalServerErrorException,
  ConflictException
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  ObjectResponseDto,
  ArrayResponseDto,
  PaginatedResponseDto,
} from 'src/common/dtos';
import { MSG } from 'src/common/constants';


import {
  NewsResponseDto,
  ListRequestDto
} from '../dto';
import { NewsRepository } from '../repository';
import { getPaginationMetadata } from 'src/utils';

@Injectable()
export class NewsService {
  constructor(
    private readonly newsRepository:NewsRepository,
  ) { }

  async getPaginated(
        listRequestDto: ListRequestDto
      ): Promise<PaginatedResponseDto<NewsResponseDto>> {
        try {
          const result = await this.newsRepository.getPaginated(listRequestDto);
          if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('News'));
          const dataList = plainToInstance(NewsResponseDto, result.list);
          const metaData = getPaginationMetadata(
            result.count,
            listRequestDto.skip,
            listRequestDto.limit,
          );
          return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('News'), dataList, metaData);
        } catch (error) {
          throw new HttpException(error.message, error.status);
        }
      }


  async findOne(id): Promise<ObjectResponseDto<NewsResponseDto>>{
    try {

      const gallery = await this.newsRepository.findOne(id);
      if(!gallery) throw new ConflictException(MSG.ERROR.CONFLICT('Gallery'));

      return new ObjectResponseDto(
          MSG.COMMON.FETCH_ONE('Gallery'),
          plainToInstance(NewsResponseDto, gallery),
        );

    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }      
  
}
