import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { Cache } from 'cache-manager';

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async setCache(key: string, value: any) {
    await this.cacheManager.set(key, value);
  }

  async getCache(key: string): Promise<any> {
    return await this.cacheManager.get(key);
  }

  async delCache(key: string) {
    await this.cacheManager.del(key);
  }
}
