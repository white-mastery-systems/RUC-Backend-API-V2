import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GalleryController, } from './controller';
import { GalleryService } from './service';
import { GalleryRepository } from './repository';
import { Gallery, GallerySchema } from 'src/common/schemas';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: Gallery.name, schema: GallerySchema }
  ])],
  controllers: [ GalleryController],
  providers: [ GalleryService, GalleryRepository],
  exports: [GalleryService, GalleryRepository],
})
export class GalleryModule {}
