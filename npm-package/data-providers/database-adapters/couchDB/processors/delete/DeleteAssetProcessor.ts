import { BaseAssetProcessor } from '../BaseAssetProcessor';
import { NonExistentAssetError } from '../errors/NonExistentAssetError';
import { Injectable } from '@nestjs/common';
import { CouchDBService } from '../../CouchDBService';
import { AssetInterface, Mutex } from 'panopticon-fabric-connector';
import { ErrorCodeEnum } from '../../../../enums/ErrorCodeEnum';
import { ErrorMessageEnum } from '../../enums/ErrorMessageEnum';
import { Log } from '../../../../logger/Log';

@Injectable()
export class DeleteAssetProcessor extends BaseAssetProcessor {
  public constructor(couchDBService: CouchDBService, mutex: Mutex) {
    super(couchDBService, mutex);
  }

  public async processAsset(asset: AssetInterface, channelName: string): Promise<any> {
    let assetToDelete: AssetInterface;
    try {
      assetToDelete = await this.databaseConnection.get(asset._id, channelName, true);
    } catch (error) {
      if (
        error.statusCode === ErrorCodeEnum.NotFound &&
        error.reason === ErrorMessageEnum.deleted
      ) {
        Log.fabric.error(
          `Asset with id: '${asset._id}' has been already deleted from off-chain database.`
        );

        return this.databaseConnection.writeHistoryToCouchDB(channelName, asset._id, asset);
      }
    }

    if (!assetToDelete) {
      throw new NonExistentAssetError(asset._id);
    }

    return this.databaseConnection.deleteRecord(channelName, assetToDelete.id, asset);
  }
}
