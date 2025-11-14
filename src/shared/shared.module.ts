import { Module, Global } from '@nestjs/common';
import { JwtAuthModule } from './jwt/jwt.module';
import { EmailModule } from './email/email.module';
import { LoggerModule } from './logger/logger.module';
import { CacheConfigModule } from './cache/cache.module';
@Global()
@Module({
  imports: [JwtAuthModule, EmailModule, LoggerModule, CacheConfigModule],
  providers: [],
  exports: [JwtAuthModule, EmailModule, LoggerModule, CacheConfigModule],
})
export class SharedModule {}
