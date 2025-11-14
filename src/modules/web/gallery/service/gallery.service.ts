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
  GalleryResponseDto,
  ListRequestDto
} from '../dto';
import { GalleryRepository } from '../repository';
import { getPaginationMetadata } from 'src/utils';

@Injectable()
export class GalleryService {
  constructor(
    private readonly galleryRepository:GalleryRepository,
  ) { }

  async getPaginated(
        listRequestDto: ListRequestDto
      ): Promise<PaginatedResponseDto<GalleryResponseDto>> {
        try {
          const result = await this.galleryRepository.getPaginated(listRequestDto);
          if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Sports'));
          const dataList = plainToInstance(GalleryResponseDto, result.list);
          const metaData = getPaginationMetadata(
            result.count,
            listRequestDto.skip,
            listRequestDto.limit,
          );
          return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('Sports'), dataList, metaData);
        } catch (error) {
          throw new HttpException(error.message, error.status);
        }
      }


  async findOne(id): Promise<ObjectResponseDto<GalleryResponseDto>>{
    try {

      const gallery = await this.galleryRepository.findOne(id);
      if(!gallery) throw new ConflictException(MSG.ERROR.CONFLICT('Gallery'));

      return new ObjectResponseDto(
          MSG.COMMON.FETCH_ONE('Gallery'),
          plainToInstance(GalleryResponseDto, gallery),
        );

    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }      
  
}
