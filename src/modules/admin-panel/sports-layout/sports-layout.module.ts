import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Sports, SportsSchema } from 'src/common/schemas';
import { SportsLayoutController } from './controller';
import { SportsLayoutService } from './service';
import { SportsLayoutRepository } from './repository';
import { SportsLayout, SportsLayoutSchema } from 'src/common/schemas/sports-layouts.schema';
import { CommonModule } from 'src/modules/common/common.module';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: Sports.name, schema: SportsSchema },
    { name: SportsLayout.name, schema: SportsLayoutSchema }
  ]), CommonModule],
  controllers: [SportsLayoutController],
  providers: [SportsLayoutService, SportsLayoutRepository],
  exports: [SportsLayoutService, SportsLayoutRepository],
})
export class SportsLayoutModule {}
