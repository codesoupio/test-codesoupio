import { Injectable } from '@nestjs/common';
import { Mutex } from 'panopticon-fabric-connector';
import { CouchDBService } from '../CouchDBService';

@Injectable()
export abstract class BaseAssetProcessor {
  protected databaseConnection: CouchDBService;

  protected constructor(
    private readonly couchDBService: CouchDBService,
    protected readonly mutex: Mutex
  ) {
    this.databaseConnection = this.couchDBService;
  }

  public async process(inputData: any, channelName: string): Promise<any> {
    await this.mutex.lockWriteLock();

    let asset: any;
    try {
      asset = await this.processAsset(inputData, channelName);
    } catch (error) {
      this.mutex.releaseWriteLock();
      throw error;
    }

    this.mutex.releaseWriteLock();

    return asset;
  }

  protected abstract processAsset(inputData: any, channelName: string): Promise<any>;
}
