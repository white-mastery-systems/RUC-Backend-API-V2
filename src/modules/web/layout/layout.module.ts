import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventLayoutController, LayoutController } from './controller';
import { EventLayoutService, LayoutService } from './service';
import { EventLayoutRepository, LayoutRepository } from './repository';
import { EventsLayout, EventsLayoutSchema, LiveMatches, LiveMatchesSchema, Matches, MatchesSchema, Participant, ParticipantSchema, Sports, SportsCategory, SportsCategorySchema, SportsSchema, Tournament, TournamentSchema } from 'src/common/schemas';
import { SportsLayout, SportsLayoutSchema } from 'src/common/schemas/sports-layouts.schema';
import { HomeLayout, HomeLayoutSchema } from 'src/common/schemas/home-layout.schema';
import { HomeLayoutController } from './controller/home.controller';
import { Events, EventsSchema } from 'src/common/schemas/event.schema';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: Tournament.name, schema: TournamentSchema },
    { name: Sports.name, schema: SportsSchema },
    { name: SportsCategory.name, schema: SportsCategorySchema },
    { name: Matches.name, schema: MatchesSchema },
    { name: Participant.name, schema: ParticipantSchema },
    { name: LiveMatches.name, schema: LiveMatchesSchema },
    { name: SportsLayout.name, schema: SportsLayoutSchema },
    { name: EventsLayout.name, schema: EventsLayoutSchema },
     { name: HomeLayout.name, schema: HomeLayoutSchema },
     { name: Events.name, schema: EventsSchema }
  ])],
  controllers: [LayoutController, EventLayoutController, HomeLayoutController],
  providers: [LayoutService, EventLayoutService, LayoutRepository, EventLayoutRepository],
  exports: [LayoutService, EventLayoutService, LayoutRepository, EventLayoutRepository],
})
export class LayoutModule {}
