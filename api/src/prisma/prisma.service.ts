import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';
import { optionsMariaDb } from './connexion.js';

/** Base MariaDB (MySQL) : celle de l'hébergeur o2switch, MariaDB 11.4 en local et en CI. */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(config: ConfigService) {
    super({
      adapter: new PrismaMariaDb(optionsMariaDb(config.getOrThrow<string>('DATABASE_URL'))),
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
