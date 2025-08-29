import { DocumentInsertResponse } from 'nano';
import { Checkpoint } from '../../../checkpoint/Checkpoint';
import { AssetInterface, FabricConnector, ProcessService } from 'panopticon-fabric-connector';
import { CouchDBService } from '../CouchDBService';

export class MockCouchDBService extends CouchDBService {
  private readonly database: Map<string, any> = new Map([]);
  private checkPointDataStore: Checkpoint[] = [];

  public constructor(nanoFactory: any, fabricConnector: FabricConnector) {
    super(fabricConnector, {} as ProcessService, nanoFactory);
  }

  public async initialize(): Promise<void> {
    this.checkPointDataStore = [];
  }

  public async writeToCouchDB(channelName: string, key: string, value: any): Promise<any> {
    this.database.set(key, value);

    return value;
  }

  public async writeHistoryToCouchDB(channelName: string, key: string, value: any): Promise<any> {
    const historyKey = `history-${key}`;

    this.database.set(historyKey, value);

    return value;
  }

  public async get(id): Promise<any> {
    return this.database.get(id);
  }

  /* eslint-disable-next-line  @typescript-eslint/no-unused-vars */
  public async deleteRecord(channelName: string, key: string, asset: AssetInterface): Promise<any> {
    this.database.delete(key);

    return asset;
  }

  public async insertOrUpdateCheckpoint(checkpoint: Checkpoint): Promise<DocumentInsertResponse> {
    const existingCheckPoint = this.checkPointDataStore.find(
      (dataStoreCheckpoint) => checkpoint.channelName === dataStoreCheckpoint.channelName
    );
    if (existingCheckPoint) {
      this.checkPointDataStore[this.checkPointDataStore.indexOf(existingCheckPoint)] = checkpoint;
    } else {
      this.checkPointDataStore.push(checkpoint);
    }

    return {
      id: checkpoint._id,
      rev: checkpoint._rev + 1,
      ok: true
    };
  }

  public async findCheckPointsByChannelName(channelName: string): Promise<Checkpoint[]> {
    return this.checkPointDataStore.filter((checkpoint) => checkpoint.channelName === channelName);
  }

  public async findAllCheckpoints(): Promise<Checkpoint[]> {
    return this.checkPointDataStore;
  }
}
