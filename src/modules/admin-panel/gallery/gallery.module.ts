import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Gallery, GallerySchema} from 'src/common/schemas';
import { GalleryController } from './controller';
import { GalleryService } from './service';
import { GalleryRepository } from './repository';
import { CommonModule } from 'src/modules/common/common.module';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: Gallery.name, schema: GallerySchema },
  ]), CommonModule],
  controllers: [GalleryController],
  providers: [GalleryService, GalleryRepository],
  exports: [GalleryService, GalleryRepository],
})
export class GalleryModule {}
