import 'reflect-metadata';
import { CouchDBService } from './CouchDBService';
import { MockNanoFactory } from './mocks/MockNanoFactory';
import { MockNano } from './mocks/MockNano';
import { createMock } from '@golevelup/ts-jest';
import { FabricConnector } from 'panopticon-fabric-connector';
import { ProcessService } from '../../ProcessService';
import { Config } from '../../../configuration/Config';
import { Checkpoint } from '../../checkpoint/Checkpoint';

describe('A couchDB Service', () => {
  const checkpointDocumentDatabaseName = 'block-processing';
  jest.replaceProperty(Config, 'checkpointDocumentDatabaseName', checkpointDocumentDatabaseName);
  jest.replaceProperty(Config, 'panopticonChaincodeName', 'chaincode');
  jest.replaceProperty(Config, 'historyDatabaseSuffix', 'history');

  let couchdbService: CouchDBService;

  const channelName = 'channel';
  const mockNano = new MockNano() as any;
  const mockNanoFactory = new MockNanoFactory(mockNano) as any;
  const mockFabricConnector = createMock<FabricConnector>({
    getUniqueChannels: () => ['channel']
  });

  const mockProcessService = createMock<ProcessService>();

  beforeEach(async () => {
    couchdbService = new CouchDBService(mockFabricConnector, mockProcessService, mockNanoFactory);
    await couchdbService.initialize();

    jest.clearAllMocks();
  });

  it('should not call the destroy function, but call the create function if the database does not exist', async () => {
    await couchdbService.initialize();

    expect(mockNano.db.destroy).not.toHaveBeenCalled();
    expect(mockNano.db.create).toHaveBeenCalled();
  });

  it('should not call the destroy function, but call the create function if the system databases do not exist', async () => {
    jest.replaceProperty(Config, 'forceTablesInitialization', 'disabled');
    jest.replaceProperty(Config, 'channelsToInitialize', '["channel"]');
    jest.replaceProperty(Config, 'couchdbSystemDatabases', '["_users", "_replicator"]');

    mockNano.setDatabaseName(Config.checkpointDocumentDatabaseName);

    const mockNanoFactoryNew = new MockNanoFactory(mockNano) as any;
    const mockFabricConnectorNew = createMock<FabricConnector>({
      getUniqueChannels: () => [channelName]
    });
    const newCouchdbService = new CouchDBService(
      mockFabricConnectorNew,
      mockProcessService,
      mockNanoFactoryNew
    );

    await newCouchdbService.initialize();

    expect(mockNano.db.destroy).toHaveBeenCalledTimes(0);
    expect(mockNano.db.create).toHaveBeenCalledTimes(2);
  });

  it('should call the destroy function if the forceTablesInitialization is enabled, channel is in the list to be initialized and the database exists', async () => {
    jest.replaceProperty(Config, 'forceTablesInitialization', 'enabled');
    jest.replaceProperty(Config, 'channelsToInitialize', '["channel"]');
    jest.replaceProperty(Config, 'couchdbSystemDatabases', '[]');

    mockNano.setDatabaseName(Config.checkpointDocumentDatabaseName);

    const mockNanoFactoryNew = new MockNanoFactory(mockNano) as any;
    const mockFabricConnectorNew = createMock<FabricConnector>({
      getUniqueChannels: () => [channelName]
    });
    const newCouchdbService = new CouchDBService(
      mockFabricConnectorNew,
      mockProcessService,
      mockNanoFactoryNew
    );

    await newCouchdbService.initialize();

    expect(mockNano.db.destroy).toHaveBeenCalledTimes(3);
    expect(mockNano.db.create).toHaveBeenCalledTimes(3);
  });

  it('should not call the destroy function if the forceTablesInitialization is enabled, channel is not in the list to be initialized and the database exists', async () => {
    jest.replaceProperty(Config, 'forceTablesInitialization', 'enabled');
    jest.replaceProperty(Config, 'channelsToInitialize', '["another channel"]');
    jest.replaceProperty(Config, 'couchdbSystemDatabases', '[]');

    mockNano.setDatabaseName(Config.checkpointDocumentDatabaseName);

    const mockNanoFactoryNew = new MockNanoFactory(mockNano) as any;
    const mockFabricConnectorNew = createMock<FabricConnector>({
      getUniqueChannels: () => [channelName]
    });
    const newCouchdbService = new CouchDBService(
      mockFabricConnectorNew,
      mockProcessService,
      mockNanoFactoryNew
    );

    await newCouchdbService.initialize();

    expect(mockNano.db.destroy).not.toHaveBeenCalled();
    expect(mockNano.db.create).not.toHaveBeenCalled();
  });

  it('should call the nano use and insert functions when finding checkpoints by channel name', async () => {
    jest.replaceProperty(Config, 'checkpointDocumentDatabaseName', checkpointDocumentDatabaseName);
    const checkpoint = new Checkpoint([0, 1], channelName);

    mockNano.setDatabaseName(Config.checkpointDocumentDatabaseName);

    await couchdbService.insertOrUpdateCheckpoint(checkpoint);

    expect(mockNano.use).toHaveBeenCalledWith(Config.checkpointDocumentDatabaseName);
    expect(mockNano.insert).toHaveBeenCalledWith(checkpoint);
  });

  it('should shut down replicator when the insert function throws an error', async () => {
    mockNano.insert = jest.fn(() => {
      throw new Error();
    });

    const checkpoint = new Checkpoint([0, 1], channelName);
    await couchdbService.insertOrUpdateCheckpoint(checkpoint);

    expect(mockNano.use).toHaveBeenCalledWith(Config.checkpointDocumentDatabaseName);
    expect(mockNano.insert).toHaveBeenCalledWith(checkpoint);
    expect(mockProcessService.exit).toHaveBeenCalled();

    mockNano.insert = jest.fn();
  });

  it('should call the nano use and find functions when finding checkpoints by channel name', async () => {
    await couchdbService.findCheckPointsByChannelName(channelName);

    expect(mockNano.use).toHaveBeenCalledWith(Config.checkpointDocumentDatabaseName);
    expect(mockNano.find).toHaveBeenCalledWith({ selector: { channelName: channelName } });
  });

  it('should call the nano use and find functions when finding all checkpoints', async () => {
    await couchdbService.findAllCheckpoints();

    expect(mockNano.use).toHaveBeenCalledWith(Config.checkpointDocumentDatabaseName);
    expect(mockNano.find).toHaveBeenCalledWith({ selector: {} });
  });
});
