import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { Queue } from '../../utils/Queue';
import { BlockEventQueueItemInterface } from './interfaces/BlockEventQueueItemInterface';
import { CheckpointServiceInterface } from './interfaces/CheckpointServiceInterface';
import { Log } from '../../utils/logger/Log';
import { BlockProcessingServiceInterface } from './interfaces/BlockProcessingServiceInterface';
import { FabricEventClient } from '../../FabricEventClient';
import { EventsConfigurationInterface } from './interfaces/EventsConfigurationInterface';
import { BLOCK_PROCESSING_SERVICE, CHECKPOINT_SERVICE, EVENTS_CONFIGURATION } from '../constants/Tokens';

@Injectable()
export class BlockProcessingScheduler {
  private blockEventQueue: Queue<BlockEventQueueItemInterface> = new Queue();
  private isProcessing = false;

  public constructor(
    @Inject(BLOCK_PROCESSING_SERVICE)
    private readonly blockProcessingService: BlockProcessingServiceInterface,
    @Inject(CHECKPOINT_SERVICE)
    private readonly checkpointService: CheckpointServiceInterface,
    @Inject(forwardRef(() => FabricEventClient))
    private readonly fabricConnectorService: FabricEventClient,
    @Inject(EVENTS_CONFIGURATION)
    private readonly config: EventsConfigurationInterface
  ) {}

  public async addEvent(blockEventQueueItem: BlockEventQueueItemInterface): Promise<void> {
    this.blockEventQueue.enqueue(blockEventQueueItem);

    if (this.blockEventQueue.getSize() >= this.config.maxEventQueueSize) {
      this.onFullQueue();
    }

    await this.processBlockEvents();
  }

  private async processBlockEvents(): Promise<void> {
    if (this.isProcessing) {
      return;
    }
    this.isProcessing = true;

    while (this.blockEventQueue.getSize()) {
      await this.processBlockEvent(this.blockEventQueue.peek());
      this.blockEventQueue.dequeue();
    }

    this.isProcessing = false;
    await this.onEmptyQueue();
  }

  private async processBlockEvent(
    blockEventQueueItem: BlockEventQueueItemInterface
  ): Promise<void> {
    const processedBlockNumber = await this.blockProcessingService.processBlock(
      blockEventQueueItem.blockEvent,
      blockEventQueueItem.channelName
    );

    await this.checkpointService.storeCurrentPosition(
      processedBlockNumber,
      blockEventQueueItem.channelName
    );
  }

  private onFullQueue(): void {
    Log.config.debug(`Maximum size of block event queue reached.`);

    this.fabricConnectorService.unregisterBlockEventListeners();
  }

  private async onEmptyQueue(): Promise<void> {
    Log.config.debug(`Block Event Queue is empty.`);

    await this.fabricConnectorService.registerBlockEventListeners();
  }
}
