import { BaseAssetProcessor } from '../BaseAssetProcessor';
import { Injectable } from '@nestjs/common';
import { CouchDBService } from '../../CouchDBService';
import { Mutex, AssetInterface } from 'panopticon-fabric-connector';
import { Log } from '../../../../logger/Log';

@Injectable()
export class UpsertAssetProcessor extends BaseAssetProcessor {
  public constructor(couchDBService: CouchDBService, mutex: Mutex) {
    super(couchDBService, mutex);
  }

  public async processAsset(asset: AssetInterface, channelName: string): Promise<any> {
    const oldAsset = await this.databaseConnection.get(asset.id, channelName);

    if (!oldAsset) {
      return this.databaseConnection.writeToCouchDB(channelName, asset.id, asset);
    }

    if (oldAsset.blockHeight >= asset.blockHeight) {
      Log.fabric.error(
        `Cannot update asset with id: '${asset.id}' because a more recent version already exists in the database.`
      );

      return this.databaseConnection.writeHistoryToCouchDB(channelName, asset.id, asset);
    }

    return this.databaseConnection.writeToCouchDB(channelName, asset.id, asset);
  }
}
