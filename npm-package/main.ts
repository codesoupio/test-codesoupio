import { NestFactory } from '@nestjs/core';
import { INestApplication } from '@nestjs/common';
import { Config } from './configuration/Config';
import { AppModule } from './bootstrap/AppModule';
import { AppService } from './bootstrap/AppService';
import { Log } from './data-providers/logger/Log';
import { setTimeout } from 'node:timers/promises';
import * as process from 'node:process';
import { SettingEnum } from './data-providers/enums/SettingEnum';

const bootstrap = async (): Promise<void> => {
  const app: INestApplication = await NestFactory.create(AppModule);
  await app.get(AppService).configure(app);

  if (Config.updateIdentities === SettingEnum.Enabled) {
    await setTimeout(Config.delayToExitJob);
    process.exit(0);
  }

  await app.listen(Config.port, () => {
    Log.server.info(`Started API on port: ${Config.port}`);
  });
};

bootstrap().catch((error: Error) =>
  Log.server.error(`Failed to bootstrap server with error: ${error.stack}`)
);
