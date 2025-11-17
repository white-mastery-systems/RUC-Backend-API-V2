import { Module } from '@nestjs/common';
import { AdminUsersModule } from './admin-users/admin-users.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ScheduleModule } from '@nestjs/schedule';
import { SportsCategoryModule } from './sport-category/sport-category.module';
import { TournamentStructureModule } from './tournament-structure/tournament-structure.module';
import { SportsModule } from './sports/sport.module';
// import { TournamentModule } from './tournament-v1/tournament.module';
import { TournamentModule } from './tournament/tournament.module';
import { PlayerManagementModule } from './player-management/player-management.module';
import { SportsLayoutModule } from './sports-layout/sports-layout.module';
import { EventLayoutModule } from './event-layout/event-layout.module';
import { GalleryModule } from './gallery/gallery.module';
import { EventsModule } from './events/events.module';
import { HomeLayoutModule } from './home-layout/home-layout.module';
import { NewsModule } from './news/news.module';

@Module({
  imports: [EventsModule, GalleryModule, AdminUsersModule, DashboardModule, SportsCategoryModule, TournamentStructureModule, SportsModule, TournamentModule, PlayerManagementModule, SportsLayoutModule, EventLayoutModule, HomeLayoutModule, NewsModule, ScheduleModule.forRoot()]
})
export class AdminPanelModule {}
