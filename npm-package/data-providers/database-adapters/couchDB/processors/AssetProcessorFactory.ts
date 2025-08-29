import { BaseAssetProcessor } from './BaseAssetProcessor';
import { Injectable } from '@nestjs/common';
import { AssetProcessorFactoryInterface } from '../../interfaces/AssetProcessorFactoryInterface';
import { Log } from '../../../logger/Log';
import { CouchDBService } from '../CouchDBService';
import { DeleteAssetProcessor } from './delete/DeleteAssetProcessor';
import { AssetInterface, Mutex } from 'panopticon-fabric-connector';
import { UpsertAssetProcessor } from './upsert/UpsertAssetProcessor';

@Injectable()
export class AssetProcessorFactory implements AssetProcessorFactoryInterface {
  public constructor(
    private readonly couchDBService: CouchDBService,
    private readonly mutex: Mutex
  ) {}

  public create(asset: AssetInterface): BaseAssetProcessor {
    try {
      return asset.isDelete
        ? new DeleteAssetProcessor(this.couchDBService, this.mutex)
        : new UpsertAssetProcessor(this.couchDBService, this.mutex);
    } catch (error) {
      Log.config.warn(`Asset  of type not implemented, skipping transaction`);
      throw error;
    }
  }
}
