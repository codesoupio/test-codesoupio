import 'reflect-metadata';
import { CheckpointService } from './CheckpointService';
import { Checkpoint } from './Checkpoint';
import { CheckpointDatabaseService } from './CheckpointDatabaseService';
import { Mutex } from './Mutex';
import { Config } from '../../configuration/Config';
import { createMock } from '@golevelup/ts-jest';
import { NanoFactory } from '../database-adapters/couchDB/NanoFactory';
import { FabricConnector } from 'panopticon-fabric-connector';
import { MockCouchDBService } from '../database-adapters/couchDB/mocks/MockCouchDBService';

describe('The CheckpointService', () => {
  const channelName = 'testChannel';
  const startPosition = 1;
  let checkpointService: CheckpointService;
  const mutex = new Mutex();
  const mockNanoFactory = createMock<NanoFactory>();
  const fabricConnector = createMock<FabricConnector>();
  const couchDBService = new MockCouchDBService(mockNanoFactory, fabricConnector);
  const checkPointDatabaseService = new CheckpointDatabaseService(couchDBService);

  const getCheckPointsByChannelName = jest.spyOn(
    checkPointDatabaseService,
    'getCheckPointsByChannelName'
  );

  beforeEach(async () => {
    await couchDBService.insertOrUpdateCheckpoint(new Checkpoint([startPosition], channelName));
    checkpointService = new CheckpointService(checkPointDatabaseService, mutex);
    jest.clearAllMocks();
  });

  it('should store the current position', async () => {
    const blockHeight = 100;
    const blockHeightToStoreInCheckpoint = blockHeight + 1;
    await checkpointService.storeCurrentPosition(blockHeight, channelName);
    const checkpoints: Checkpoint[] = await checkPointDatabaseService.getAllCheckPoints();

    expect(checkpoints[0].position.length).toBe(2);
    expect(checkpoints[0].position[0]).toBe(startPosition);
    expect(checkpoints[0].position[1]).toBe(blockHeightToStoreInCheckpoint);
  });

  it('should get the current position', async () => {
    const positions = await checkpointService.getCurrentPositions();

    expect(positions.get(channelName)).toBe(startPosition);
  });

  it('should get the checkpoint from the database when it does not have on cache', async () => {
    const blockHeight = 100;
    await checkpointService.storeCurrentPosition(blockHeight, channelName);

    expect(getCheckPointsByChannelName).toHaveBeenCalledTimes(1);
  });

  it('should get the checkpoint from cache when it has been previously stored', async () => {
    const blockHeight = 100;
    await checkpointService.storeCurrentPosition(blockHeight, channelName);
    await checkpointService.storeCurrentPosition(blockHeight + 1, channelName);

    expect(getCheckPointsByChannelName).toHaveBeenCalledTimes(1);
  });

  it('should not fail when the checkpoint has no positions yet', async () => {
    const currentPosition = 7;
    const newPositionToProcess = currentPosition + 1;
    await couchDBService.insertOrUpdateCheckpoint(new Checkpoint([], channelName));
    await checkpointService.storeCurrentPosition(currentPosition, channelName);
    const currentPositions = await checkpointService.getCurrentPositions();

    expect(currentPositions.get(channelName)).toBe(newPositionToProcess);
  });

  it('should start right before the first gap', async () => {
    await couchDBService.insertOrUpdateCheckpoint(new Checkpoint([0, 1, 2, 3, 5, 6], channelName));
    const currentPositions = await checkpointService.getCurrentPositions();

    expect(currentPositions.get(channelName)).toBe(3);
  });

  it('should start from default starting block number if the position is empty', async () => {
    const emptyPosition = [];
    const checkPointWithNoPosition = new Checkpoint(emptyPosition, channelName);
    await couchDBService.insertOrUpdateCheckpoint(checkPointWithNoPosition);

    const currentPositions = await checkpointService.getCurrentPositions();
    const startBlockNumber = currentPositions.get(channelName);

    expect(startBlockNumber).toBe(Config.defaultStartingBlockNumber);
  });

  it('should start from 0 if the position is [0]', async () => {
    await couchDBService.insertOrUpdateCheckpoint(new Checkpoint([0], channelName));
    const currentPositions = await checkpointService.getCurrentPositions();

    expect(currentPositions.get(channelName)).toBe(0);
  });

  it('should start right before the first gap if there are duplicates', async () => {
    await couchDBService.insertOrUpdateCheckpoint(new Checkpoint([0, 1, 1, 1, 2, 6], channelName));
    const currentPositions = await checkpointService.getCurrentPositions();

    expect(currentPositions.get(channelName)).toBe(2);
  });

  it('should update the last position if there are no gaps', async () => {
    await couchDBService.insertOrUpdateCheckpoint(
      new Checkpoint([0, 1, 2, 3, 4, 5, 6], channelName)
    );
    await checkpointService.storeCurrentPosition(6, channelName);
    const currentPositions = await checkpointService.getCurrentPositions();
    const checkpoints = await couchDBService.findCheckPointsByChannelName(channelName);

    expect(currentPositions.get(channelName)).toBe(7);
    expect(checkpoints[0].position).toStrictEqual([7]);
  });

  it('should keep the gaps if we increment the last block by one', async () => {
    await couchDBService.insertOrUpdateCheckpoint(new Checkpoint([2, 4, 6], channelName));
    await checkpointService.storeCurrentPosition(6, channelName);
    const currentPositions = await checkpointService.getCurrentPositions();
    const checkpoints = await couchDBService.findCheckPointsByChannelName(channelName);

    expect(currentPositions.get(channelName)).toBe(2);
    expect(checkpoints[0].position).toStrictEqual([2, 4, 6, 7]);
  });

  it('should remove the left most complete number sequence', async () => {
    await couchDBService.insertOrUpdateCheckpoint(new Checkpoint([0, 2, 3, 4, 6], channelName));
    await checkpointService.storeCurrentPosition(0, channelName);
    const currentPositions = await checkpointService.getCurrentPositions();
    const checkpoints = await couchDBService.findCheckPointsByChannelName(channelName);

    expect(currentPositions.get(channelName)).toBe(4);
    expect(checkpoints[0].position).toStrictEqual([4, 6]);
  });

  it('should not remove complete number sequences between gaps', async () => {
    await couchDBService.insertOrUpdateCheckpoint(new Checkpoint([0, 2, 3, 4, 6], channelName));
    await checkpointService.storeCurrentPosition(6, channelName);
    const currentPositions = await checkpointService.getCurrentPositions();
    const checkpoints = await couchDBService.findCheckPointsByChannelName(channelName);

    expect(currentPositions.get(channelName)).toBe(0);
    expect(checkpoints[0].position).toStrictEqual([0, 2, 3, 4, 6, 7]);
  });
});
