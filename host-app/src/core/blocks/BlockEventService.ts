import { ProcessService } from '../../utils/ProcessService';
import { Injectable } from '@nestjs/common';
import { CloseableAsyncIterable } from '@hyperledger/fabric-gateway';
import { BlockEventHandler } from './BlockEventHandler';
import { FabricGracefulShutdownService } from './FabricGracefulShutdownService';
import { Log } from '../../utils/logger/Log';

@Injectable()
export class BlockEventService {
  public isConnected = false;
  public streamsConnectionPool: Map<string, CloseableAsyncIterable<any>> = new Map();

  public constructor(
    private readonly blockEventHandler: BlockEventHandler,
    private readonly processService: ProcessService,
    private readonly gracefulShutdownService: FabricGracefulShutdownService
  ) {}

  public onStreamOpen(channel: string, stream: CloseableAsyncIterable<any>): void {
    try {
      this.streamsConnectionPool?.get(channel)?.close?.();
    } catch (error) {
      Log.fabric.error(
        `Error while trying to close existing stream for channel: ${channel}, ${error.stack}`
      );
      throw error;
    }

    this.streamsConnectionPool.set(channel, stream);
  }

  public async connect(
    startingBlockNumbersForChannels: Map<string, number>,
    gatewayConnection: any
  ): Promise<void> {
    if (this.isConnected) {
      return;
    }

    try {
      Log.fabric.info('Connecting block event listeners.');
      this.isConnected = true;

      for (const [channelName, startingBlockNumber] of startingBlockNumbersForChannels.entries()) {
        const channelConnection = gatewayConnection?.channelConnectionPool?.get(channelName);
        if (!channelConnection) {
          throw new Error(`There is not an active channel connection for channel: ${channelName}`);
        }

        this.blockEventHandler
          .handleBlockEvent(startingBlockNumber, channelName, channelConnection.network)
          .catch((error: Error) => {
            Log.fabric.error(
              `Block stream error on channel ${channelName}: error ${JSON.stringify(error)}`
            );
            this.gracefulShutdownService.shutdownGateway(gatewayConnection);
          });
      }
    } catch (error) {
      Log.fabric.error(`Could not register the block event listeners`);
      throw error;
    }
  }

  public disconnect(): void {
    if (!this.isConnected) {
      return;
    }

    Log.fabric.debug('Disconnecting block event listeners.');

    for (const [channel, stream] of this.streamsConnectionPool.entries()) {
      try {
        stream?.close();
      } catch (error) {
        Log.server.error(`Error while trying to disconnect stream from: ${channel}`);
        this.processService.exit(1);
      }
    }
  }
}
