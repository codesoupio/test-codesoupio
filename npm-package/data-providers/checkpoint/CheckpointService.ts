import { Checkpoint } from './Checkpoint';
import { CheckpointDatabaseService } from './CheckpointDatabaseService';
import { DuplicateCheckPointEntriesError } from './DuplicateCheckPointEntriesError';
import { Injectable } from '@nestjs/common';
import { Mutex } from 'panopticon-fabric-connector';
import { Config } from '../../configuration/Config';
import { Log } from '../logger/Log';

@Injectable()
export class CheckpointService {
  private readonly checkpointMap: Map<string, Checkpoint> = new Map<string, Checkpoint>();

  public constructor(
    private readonly checkpointDatabaseService: CheckpointDatabaseService,
    private readonly mutex: Mutex
  ) {}

  public async storeCurrentPosition(blockHeight: number, channelName: string): Promise<void> {
    await this.mutex.lockWriteLock();

    const checkPoint = await this.getCheckpointForChannel(channelName);
    const updatedCheckpoint = this.createUpdatedCheckpoint(checkPoint, ++blockHeight);

    await this.storeCheckpoint(updatedCheckpoint);

    this.mutex.releaseWriteLock();
  }

  public async getCurrentPositions(): Promise<Map<string, number>> {
    const startBlockNumberAndChannels = new Map<string, number>();

    const checkpoints = await this.checkpointDatabaseService.getAllCheckPoints();
    checkpoints.forEach((checkpoint) => {
      const restartPosition = this.getRestartPosition(checkpoint.position);
      startBlockNumberAndChannels.set(checkpoint.channelName, restartPosition);
    });

    return startBlockNumberAndChannels;
  }

  private async getCheckpointForChannel(channelName: string): Promise<Checkpoint> {
    let checkPoint: Checkpoint;

    if (!this.checkpointMap.has(channelName)) {
      checkPoint = await this.getCheckpointFromDatabase(channelName);
    } else {
      checkPoint = this.checkpointMap.get(channelName);
    }

    return checkPoint;
  }

  private async storeCheckpoint(checkpoint: Checkpoint): Promise<void> {
    const upsertResponse = await this.checkpointDatabaseService.upsert(checkpoint);

    checkpoint._rev = upsertResponse.rev;
    checkpoint._id = upsertResponse.id;

    this.checkpointMap.set(checkpoint.channelName, checkpoint);
  }

  private async getCheckpointFromDatabase(channelName: string): Promise<Checkpoint> {
    const checkpoints: Checkpoint[] =
      await this.checkpointDatabaseService.getCheckPointsByChannelName(channelName);
    if (checkpoints.length > 1) {
      throw new DuplicateCheckPointEntriesError(checkpoints);
    }

    const checkpoint: Checkpoint = checkpoints[0];
    if (!checkpoint) {
      Log.config.info(`Checkpoint not found. Starting fresh.`);

      return new Checkpoint([Config.defaultStartingBlockNumber], channelName);
    }

    return checkpoint;
  }

  private createUpdatedCheckpoint(checkpoint: Checkpoint, newBlockHeight: number): Checkpoint {
    if (!checkpoint.position) {
      checkpoint.position = [];
    }

    const isTheNewBlockNextInLine = newBlockHeight === this.getRestartPosition(checkpoint.position);

    if (isTheNewBlockNextInLine && this.isCurrentPositionHighestPosition(checkpoint.position)) {
      Log.config.info(
        `Update [${checkpoint.position}] to [${newBlockHeight}] for '${checkpoint.channelName}'`
      );
      checkpoint.position = [newBlockHeight];
    } else if (!checkpoint.position.includes(newBlockHeight)) {
      Log.config.info(
        `Add ${newBlockHeight} to [${checkpoint.position}] for '${checkpoint.channelName}'`
      );
      checkpoint.position.push(newBlockHeight);
      this.sortPositions(checkpoint.position);
      this.removePositionsBeforeRestartPosition(checkpoint.position);
    }

    return checkpoint;
  }

  private removePositionsBeforeRestartPosition(positions: number[]): void {
    const oneBeforeRestartPositionIndex = positions.indexOf(this.getRestartPosition(positions));
    if (oneBeforeRestartPositionIndex >= 0) {
      positions.splice(0, oneBeforeRestartPositionIndex);
    }
  }

  private isCurrentPositionHighestPosition(positions: number[]): boolean {
    const currentPosition = this.getRestartPosition(positions);
    const highestPosition = Math.max(...positions);

    return currentPosition === highestPosition;
  }

  private getRestartPosition(positions: number[]): number {
    if (positions?.length === 0) {
      Log.config.info(`No positions found. Start from block: ${Config.defaultStartingBlockNumber}`);

      return Config.defaultStartingBlockNumber;
    }

    if (positions.length === 1 && positions[0] === Config.defaultStartingBlockNumber) {
      return Config.defaultStartingBlockNumber;
    }

    return this.findLowestUnprocessedBlock(positions) - 1;
  }

  private findLowestUnprocessedBlock(positions: number[]): number {
    for (let i = 1; i < positions.length; i += 1) {
      if (positions[i] - positions[i - 1] > 1) {
        const lowestUnprocessedBlock = positions[i - 1] + 1;
        Log.config.info(
          `Lowest unprocessed block (${lowestUnprocessedBlock}) found in positions [${positions}].`
        );

        return lowestUnprocessedBlock;
      }
    }

    return positions[positions.length - 1] + 1;
  }

  private sortPositions(positions: number[]): void {
    positions.sort((a: number, b: number) => a - b);
  }
}
