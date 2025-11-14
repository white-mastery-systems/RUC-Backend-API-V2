import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SportsCategory, SportsCategorySchema } from 'src/common/schemas';
import { SportsCategoryController } from './controller';
import { SportsCategoryService } from './service';
import { SportsCategoryRepository } from './repository';
import { CommonModule } from 'src/modules/common/common.module';

@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: SportsCategory.name, schema: SportsCategorySchema }]), CommonModule],
  controllers: [SportsCategoryController],
  providers: [SportsCategoryService, SportsCategoryRepository],
  exports: [SportsCategoryService, SportsCategoryRepository],
})
export class SportsCategoryModule {}
