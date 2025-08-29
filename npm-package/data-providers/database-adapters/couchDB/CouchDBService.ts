import * as Nano from 'nano';
import { Checkpoint } from '../../checkpoint/Checkpoint';
import { NanoFactory } from './NanoFactory';
import { Injectable } from '@nestjs/common';
import { Config } from '../../../configuration/Config';
import { Log } from '../../logger/Log';
import { AssetNotFoundError } from './AssetNotFoundError';
import { FabricConnector, ProcessService, AssetInterface } from 'panopticon-fabric-connector';
import * as fs from 'fs';
import * as path from 'path';
import { ErrorCodeEnum } from '../../enums/ErrorCodeEnum';
import { ErrorMessageEnum } from './enums/ErrorMessageEnum';
import { DocumentDestroyResponse, DocumentInsertResponse, MaybeDocument } from 'nano';
import { FeatureToggleEnum } from './enums/FeatureToggleEnum';
import { CouchDbIndexEnum } from './enums/CouchDbIndexEnum';

@Injectable()
export class CouchDBService {
  public nanoFactories: Map<string, Nano.ServerScope>;
  private channels: string[];

  public constructor(
    private readonly fabricConnector: FabricConnector,
    private readonly processService: ProcessService,
    private nanoFactory: NanoFactory
  ) {}

  public async initialize(): Promise<void> {
    this.channels = this.fabricConnector.getUniqueChannels();
    this.nanoFactories = this.nanoFactory.create(this.channels);

    for (const channel of this.channels) {
      try {
        const nanoServerScope = this.nanoFactories.get(channel);

        await this.createSystemDatabases(nanoServerScope, channel);

        const databaseExists = await this.checkIfDatabaseExists(
          Config.checkpointDocumentDatabaseName,
          nanoServerScope
        );

        if (databaseExists && Config.forceTablesInitialization === FeatureToggleEnum.Enabled) {
          await this.forceTablesInitialization(nanoServerScope, channel);
        }

        if (databaseExists && Config.forceIndexesRecreation === FeatureToggleEnum.Enabled) {
          await this.createIndexesForChannel(channel, nanoServerScope);
        }

        if (!databaseExists) {
          await this.initialiseDatabaseForChannel(nanoServerScope, channel);
        }

        Log.config.info(
          `Off chain database initialization for channel: ${channel} successfully completed.`
        );
      } catch (error) {
        Log.config.error(
          `Can not initialize database for channel: ${channel}, reason: ${error}. Shutting down replicator`
        );

        this.processService.exit(Config.exitCode);
      }
    }
  }

  public async get(id: string, channelName: string, throwError = false): Promise<any> {
    const nanoServerScope = this.nanoFactories.get(channelName);
    const databaseName = this.getDatabaseNameFromChannel(channelName);

    try {
      return await nanoServerScope.db.use(databaseName).get(id);
    } catch (error) {
      if (
        error.statusCode === ErrorCodeEnum.NotFound &&
        (error.reason === ErrorMessageEnum.missing || error.reason === ErrorMessageEnum.deleted)
      ) {
        if (throwError) {
          throw new AssetNotFoundError(id);
        }

        return;
      }
      Log.server.error(`Failed to query by id the database with error: ${JSON.stringify(error)}`);
      throw error;
    }
  }

  public async insertOrUpdateCheckpoint(
    checkpoint: Checkpoint
  ): Promise<Nano.DocumentInsertResponse> {
    const nanoServerScope = this.nanoFactories.get(checkpoint.channelName);

    try {
      return await nanoServerScope.use(Config.checkpointDocumentDatabaseName).insert(checkpoint);
    } catch (error) {
      Log.fabric.error('There  was a problem inserting to the couchdb. Shutting down replicator.');

      this.processService.exit(Config.exitCode);
    }
  }

  public async findCheckPointsByChannelName(channelName: string): Promise<Checkpoint[]> {
    const nanoServerScope = this.nanoFactories.get(channelName);

    return (
      await nanoServerScope
        .use(Config.checkpointDocumentDatabaseName)
        .find({ selector: { channelName: channelName } })
    ).docs as Checkpoint[];
  }

  public async findAllCheckpoints(): Promise<Checkpoint[]> {
    let checkpoints = [];
    for (const channel of this.channels) {
      const nanoServerScope = this.nanoFactories.get(channel);
      const channelCheckPoints = (
        await nanoServerScope.use(Config.checkpointDocumentDatabaseName).find({ selector: {} })
      ).docs as Checkpoint[];

      checkpoints = checkpoints.concat(channelCheckPoints);
    }

    return checkpoints;
  }

  public async deleteRecord(channelName: string, key: string, asset: AssetInterface): Promise<any> {
    await this.deleteStateRecord(channelName, asset);
    await this.writeHistoryToCouchDB(channelName, key, asset);
  }

  public async deleteStateRecord(
    channelName: string,
    asset: any
  ): Promise<DocumentDestroyResponse> {
    const nanoServerScope = this.nanoFactories.get(channelName);

    const dbname = this.getDatabaseNameFromChannel(channelName);
    const db = nanoServerScope.use(dbname);

    try {
      const currentValue = await db.get(asset._id);
      const revision = currentValue._rev;

      Log.fabric.info(`Deleting asset with id: ${asset._id} from the off-chain database`);

      return await db.destroy(asset._id, revision);
    } catch (error) {
      Log.fabric.error('There  was a problem deleting from the couchdb. Shutting down replicator.');

      this.processService.exit(Config.exitCode);
    }
  }

  public async writeToCouchDB(channelName: string, key: string, value: any): Promise<any> {
    await this.writeStateToCouchDB(channelName, key, value);
    await this.writeHistoryToCouchDB(channelName, key, value);
  }

  public async createIndexesForChannel(
    channelName: string,
    nanoServerScope: Nano.ServerScope
  ): Promise<void> {
    await this.createStateChannelIndexes(channelName, nanoServerScope);
    await this.createHistoryChannelIndexes(channelName, nanoServerScope);
  }

  private async forceTablesInitialization(
    nanoServerScope: Nano.ServerScope,
    channel: string
  ): Promise<void> {
    const channelsToInitialize = JSON.parse(Config.channelsToInitialize);

    if (channelsToInitialize.find((channelName) => channelName === channel)) {
      await nanoServerScope.db.destroy(Config.checkpointDocumentDatabaseName);

      const offChainDatabase = `${channel}_${Config.panopticonChaincodeName}`;
      await nanoServerScope.db.destroy(offChainDatabase);

      const offChainHistoryDatabase = `${channel}_${Config.panopticonChaincodeName}_${Config.historyDatabaseSuffix}`;
      await nanoServerScope.db.destroy(offChainHistoryDatabase);

      await this.initialiseDatabaseForChannel(nanoServerScope, channel);
    }
  }

  private async initialiseDatabaseForChannel(
    nanoServerScope: Nano.ServerScope,
    channel: string
  ): Promise<void> {
    await this.createDatabase(Config.checkpointDocumentDatabaseName, nanoServerScope);
    await this.createDataBasesForChannel(channel, nanoServerScope);
    await this.createIndexesForChannel(channel, nanoServerScope);
  }

  private async createStateChannelIndexes(
    channelName: string,
    nanoServerScope: Nano.ServerScope
  ): Promise<any> {
    const dataBaseName = `${channelName}_${Config.panopticonChaincodeName}`;

    Log.fabric.info(`Creating state indexes for channel: ${channelName}`);

    const indexesPaths = this.getIndexesPaths(Config.indexesDirectory);
    for (const indexPath of indexesPaths) {
      const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));

      const database = nanoServerScope.use(dataBaseName);

      await database.createIndex(index);
    }
  }

  private async createHistoryChannelIndexes(
    channelName: string,
    nanoServerScope: Nano.ServerScope
  ): Promise<any> {
    const dataBaseName = `${channelName}_${Config.panopticonChaincodeName}_${Config.historyDatabaseSuffix}`;

    Log.fabric.info(`Creating history indexes for channel: ${channelName}`);

    const indexesPaths = this.getIndexesPaths(Config.historyIndexesDirectory);
    for (const indexPath of indexesPaths) {
      const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));

      const database = nanoServerScope.use(dataBaseName);

      await database.createIndex(index);
    }
  }

  private getIndexesPaths(directoryPath: string): string[] {
    const files = fs.readdirSync(directoryPath);
    const indexesPaths = [];
    files.forEach((file) => {
      indexesPaths.push(path.join(directoryPath, file));
    });

    return indexesPaths;
  }

  private async writeStateToCouchDB(
    channelName: string,
    key: string,
    assetEntity: AssetInterface
  ): Promise<any> {
    const nanoServerScope = this.nanoFactories.get(channelName);

    const dbname = this.getDatabaseNameFromChannel(channelName);
    const db = nanoServerScope.use(dbname);

    const newValue = this.omitObjectKey(assetEntity, 'bufferValue');
    try {
      const currentValue = await db.get(key);
      newValue._rev = currentValue._rev;

      Log.fabric.info(`Adding asset with id: ${key} to the off-chain database`);

      return await db.insert(newValue, key);
    } catch (error) {
      if (
        error.statusCode === ErrorCodeEnum.NotFound &&
        (error.reason === ErrorMessageEnum.missing || error.reason === ErrorMessageEnum.deleted)
      ) {
        return db.insert(newValue, key);
      } else {
        Log.server.error(`Failed to query by id the database with error: ${JSON.stringify(error)}`);
      }
    }
  }

  public async writeHistoryToCouchDB(
    channelName: string,
    key: string,
    asset: AssetInterface
  ): Promise<DocumentInsertResponse> {
    const nanoServerScope = this.nanoFactories.get(channelName);
    const databaseName = this.getHistoryDatabaseNameFromChannel(channelName);

    if (await this.historyRecordExists(nanoServerScope, databaseName, key, asset)) {
      Log.fabric.info(
        `History record for asset with id: ${key} already exists in the off-chain database`
      );

      return;
    }

    const db = nanoServerScope.db.use(databaseName);
    const historyObject = {
      key: key,
      blockHeight: asset.blockHeight,
      isDelete: asset.isDelete,
      timestamp: asset.timestamp,
      docType: asset.docType,
      value: asset.bufferValue
    };

    try {
      Log.fabric.info(`Adding history record for asset with id: ${key} to the off-chain database`);
      return await db.insert(historyObject as MaybeDocument);
    } catch (error) {
      Log.server.error(
        `Failed to add history value for asset with id: ${key} and error: ${JSON.stringify(error)}`
      );
    }
  }

  public async historyRecordExists(
    nanoServerScope: Nano.ServerScope,
    databaseName: string,
    key: string,
    value: AssetInterface
  ): Promise<boolean> {
    const historyRecords = await this.findHistoryRecordByChannelName(
      nanoServerScope,
      databaseName,
      key,
      value
    );

    return historyRecords.length > 0;
  }

  private async checkIfDatabaseExists(
    databaseName: string,
    nanoServerScope: Nano.ServerScope
  ): Promise<boolean> {
    const databasesList: string[] = await nanoServerScope.db.list();

    return Array.isArray(databasesList) && databasesList.indexOf(databaseName) > -1;
  }

  private async createDatabase(
    databaseName: string,
    nanoServerScope: Nano.ServerScope
  ): Promise<void> {
    await nanoServerScope.db.create(databaseName);
  }

  private getDatabaseNameFromChannel(channelName: string): string {
    return `${channelName}_${Config.panopticonChaincodeName}`;
  }

  private getHistoryDatabaseNameFromChannel(channelName: string): string {
    return `${channelName}_${Config.panopticonChaincodeName}_${Config.historyDatabaseSuffix}`;
  }

  private async createDataBasesForChannel(
    channel: string,
    nanoServerScope: Nano.ServerScope
  ): Promise<void> {
    await this.createDataBaseForChannel(channel, nanoServerScope);
    await this.createHistoryDataBaseForChannel(channel, nanoServerScope);
  }

  private async createDataBaseForChannel(
    channel: string,
    nanoServerScope: Nano.ServerScope
  ): Promise<void> {
    const databaseForChannel = `${channel}_${Config.panopticonChaincodeName}`;

    const databaseExists = await this.checkIfDatabaseExists(databaseForChannel, nanoServerScope);
    if (!databaseExists) {
      await this.createDatabase(databaseForChannel, nanoServerScope);
    }
  }

  private async createHistoryDataBaseForChannel(
    channel: string,
    nanoServerScope: Nano.ServerScope
  ): Promise<void> {
    const historyDatabaseForChannel = `${channel}_${Config.panopticonChaincodeName}_${Config.historyDatabaseSuffix}`;

    const historyDatabaseExists = await this.checkIfDatabaseExists(
      historyDatabaseForChannel,
      nanoServerScope
    );
    if (!historyDatabaseExists) {
      await this.createDatabase(historyDatabaseForChannel, nanoServerScope);
    }
  }

  private async createSystemDatabases(
    nanoServerScope: Nano.ServerScope,
    channel: string
  ): Promise<void> {
    const couchdbSystemDatabases = JSON.parse(Config.couchdbSystemDatabases);

    for (const couchdbSystemDatabase of couchdbSystemDatabases) {
      if (!(await this.checkIfDatabaseExists(couchdbSystemDatabase, nanoServerScope))) {
        Log.server.info(
          `Creating system database: ${couchdbSystemDatabase} for channel: ${channel}`
        );

        await this.createDatabase(couchdbSystemDatabase, nanoServerScope);
      }
    }
  }

  private async findHistoryRecordByChannelName(
    nanoServerScope: Nano.ServerScope,
    databaseName: string,
    key: string,
    asset: AssetInterface
  ): Promise<AssetInterface[]> {
    return (
      await nanoServerScope.use(databaseName).find({
        selector: {
          key: {
            $eq: key
          },
          blockHeight: {
            $eq: asset.blockHeight
          }
        },
        use_index: CouchDbIndexEnum.assetsOnKeyAndBlockHeightIndex
      })
    ).docs as AssetInterface[];
  }

  private omitObjectKey(obj: object, omitKey: string): any {
    return Object.keys(obj).reduce((result, key) => {
      if (key !== omitKey) {
        result[key] = obj[key];
      }
      return result;
    }, {});
  }
}
