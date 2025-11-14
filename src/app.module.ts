import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { CoreModule } from './core/core.module';
import { SharedModule } from './shared/shared.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { AdminPanelModule } from './modules/admin-panel/admin-panel.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { WebModule } from './modules/web/web.module';
import { SSEModule } from './modules/common/sse/see.module';
@Module({
  imports: [CoreModule, SharedModule, AuthModule, AdminPanelModule, WebModule, SSEModule, ConfigModule.forRoot(),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 1,
          limit: 10,
        },
      ],
    }),
  ],
  controllers: [AppController],
  providers: [AppService,
    {
  provide: APP_GUARD,
  useClass: ThrottlerGuard
}
  ],
})
export class AppModule {}
