import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Sports, SportsSchema } from 'src/common/schemas';
import { HomeLayoutController } from './controller';
import { HomeLayoutService } from './service';
import { HomeLayoutRepository } from './repository';
import { CommonModule } from 'src/modules/common/common.module';
import { HomeLayout, HomeLayoutSchema } from 'src/common/schemas/home-layout.schema';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: Sports.name, schema: SportsSchema },
    { name: HomeLayout.name, schema: HomeLayoutSchema }
  ]), CommonModule],
  controllers: [HomeLayoutController],
  providers: [HomeLayoutService, HomeLayoutRepository],
  exports: [HomeLayoutService, HomeLayoutRepository],
})
export class HomeLayoutModule {}
