import { INestApplication, Injectable } from '@nestjs/common';
import { MiddlewareService } from './MiddlewareService';
import { CouchDBService } from '../data-providers/database-adapters/couchDB/CouchDBService';
import { SwaggerService } from './SwaggerService';
import { Config } from '../configuration/Config';
import { SettingEnum } from '../data-providers/enums/SettingEnum';
import { FabricConnector } from 'panopticon-fabric-connector';

@Injectable()
export class AppService {
  public constructor(
    private readonly middlewareService: MiddlewareService,
    private readonly fabricConnector: FabricConnector,
    private readonly couchDBService: CouchDBService,
    private readonly swaggerService: SwaggerService
  ) {}

  public async configure(app: INestApplication): Promise<void> {
    if (Config.updateIdentities === SettingEnum.Enabled) {
      return this.fabricConnector.updateIdentities();
    }

    this.middlewareService.apply(app);
    this.swaggerService.createDocument(app);
    await this.fabricConnector.init();
    await this.couchDBService.initialize();
    await this.fabricConnector.registerBlockEventListeners();
  }
}
