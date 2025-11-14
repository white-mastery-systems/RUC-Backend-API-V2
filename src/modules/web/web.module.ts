import { Module } from '@nestjs/common';
import { TournamentModuleWeb } from './tournament/tournament.module';
import { RegisterModule } from './register/register.module';
import { LayoutModule } from './layout/layout.module';
import { GalleryModule } from './gallery/gallery.module';

@Module({
  imports: [TournamentModuleWeb, RegisterModule, LayoutModule, GalleryModule]
})
export class WebModule {}
