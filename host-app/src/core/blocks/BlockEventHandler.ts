import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { CloseableAsyncIterable, Network } from '@hyperledger/fabric-gateway';
import { BlockEventService } from './BlockEventService';
import { FabricGracefulShutdownService } from './FabricGracefulShutdownService';
import { BlockProcessingScheduler } from './BlockProcessingScheduler';
import { BlockParser } from './BlockParser';
import { Log } from '../../utils/logger/Log';

@Injectable()
export class BlockEventHandler {
  public constructor(
    private readonly blockProcessingScheduler: BlockProcessingScheduler,
    @Inject(forwardRef(() => BlockEventService))
    private readonly blockEventService: BlockEventService,
    private readonly fabricGracefulShutdownService: FabricGracefulShutdownService
  ) {}

  public async handleBlockEvent(
    startingBlockNumber: number,
    channelName: string,
    network: Network
  ): Promise<void> {
    let iterableBlockEvents: CloseableAsyncIterable<any>;
    try {
      const iterableBlockEvents = await network.getBlockEvents({
        startBlock: BigInt(startingBlockNumber)
      });

      this.blockEventService.onStreamOpen(channelName, iterableBlockEvents);

      for await (const block of iterableBlockEvents) {
        const parsedBlock = BlockParser.parseBlock(block as any);
        await this.blockProcessingScheduler.addEvent({
          blockEvent: parsedBlock,
          channelName
        });
      }

      throw new Error('Block event stream ended');
    } catch (error) {
      try {
        iterableBlockEvents?.close();
      } catch (error) {
        Log.fabric.error(`Error while trying to disconnect streams from: ${channelName}`);
      }
    } finally {
      this.fabricGracefulShutdownService.shutdownGateway(undefined, iterableBlockEvents);
    }
  }
}
