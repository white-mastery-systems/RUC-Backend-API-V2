import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { FileUploadService } from 'src/services';
import {} from 'src/common/schemas';
import { CommonModule } from 'src/modules/common/common.module';
import { Events, EventsSchema } from 'src/common/schemas/event.schema';
import { EventsController } from './controller/events.controller';
import { EventsService } from './service';
import { EventsRepository } from './repository';

@Global()
@Module({
  imports: [
    CommonModule,
    MongooseModule.forFeature([
      { name: Events.name, schema: EventsSchema },
    ]),
  ],
  controllers: [EventsController],
  providers: [FileUploadService, EventsService, EventsRepository],
  exports: [FileUploadService, EventsService, EventsRepository]
})
export class EventsModule {}
