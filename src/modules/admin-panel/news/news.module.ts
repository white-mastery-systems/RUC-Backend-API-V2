import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { FileUploadService } from 'src/services';
import { News, NewsSchema } from 'src/common/schemas';
import { CommonModule } from 'src/modules/common/common.module';
import { NewsService } from './service';
import { NewsRepository } from './repository';
import { NewsController } from './controller';

@Global()
@Module({
  imports: [
    CommonModule,
    MongooseModule.forFeature([
      { name: News.name, schema: NewsSchema },
    ]),
  ],
  controllers: [NewsController],
  providers: [FileUploadService, NewsService, NewsRepository],
  exports: [FileUploadService, NewsService, NewsRepository]
})
export class NewsModule {}
