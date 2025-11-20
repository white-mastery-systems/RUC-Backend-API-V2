import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventsLayout, EventsLayoutSchema, Sports, SportsSchema } from 'src/common/schemas';
import { EventLayoutController } from './controller';
import { EventLayoutService } from './service';
import { EventLayoutRepository } from './repository';
import { CommonModule } from 'src/modules/common/common.module';
import { EventsSchema } from 'src/common/schemas/event.schema';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: Sports.name, schema: SportsSchema },
    { name: Event.name, schema: EventsSchema },
    { name: EventsLayout.name, schema: EventsLayoutSchema }
  ]), CommonModule],
  controllers: [EventLayoutController],
  providers: [EventLayoutService, EventLayoutRepository],
  exports: [EventLayoutService, EventLayoutRepository],
})
export class EventLayoutModule {}
