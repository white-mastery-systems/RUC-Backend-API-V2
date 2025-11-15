import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Sports, SportsSchema } from 'src/common/schemas';
import { SportsController } from './controller';
import { SportsService } from './service';
import { SportsRepository } from './repository';
import { CommonModule } from 'src/modules/common/common.module';

@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: Sports.name, schema: SportsSchema }]), CommonModule],
  controllers: [SportsController],
  providers: [SportsService, SportsRepository],
  exports: [SportsService, SportsRepository],
})
export class SportsModule {}
