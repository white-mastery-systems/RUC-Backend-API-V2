import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventsLayout, EventsLayoutSchema } from 'src/common/schemas';
import { EventLayoutController } from './controller';
import { EventLayoutService } from './service';
import { EventLayoutRepository } from './repository';
import { CommonModule } from 'src/modules/common/common.module';
import { Events, EventsSchema } from 'src/common/schemas/event.schema';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: Events.name, schema: EventsSchema },
    { name: EventsLayout.name, schema: EventsLayoutSchema }
  ]), CommonModule],
  controllers: [EventLayoutController],
  providers: [EventLayoutService, EventLayoutRepository],
  exports: [EventLayoutService, EventLayoutRepository],
})
export class EventLayoutModule {}
