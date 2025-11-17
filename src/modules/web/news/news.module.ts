import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { NewsController, } from './controller';
import { NewsService } from './service';
import { NewsRepository } from './repository';
import { News, NewsSchema } from 'src/common/schemas';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: News.name, schema: NewsSchema }
  ])],
  controllers: [ NewsController],
  providers: [ NewsService, NewsRepository],
  exports: [NewsService, NewsRepository],
})
export class NewsModule {}
