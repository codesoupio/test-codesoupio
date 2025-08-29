import { Injectable } from '@nestjs/common';
import { Log } from '../logger/Log';
import { BlockInputInterface, BlockReaderFactory } from 'panopticon-fabric-connector';
import { Config } from '../../configuration/Config';
import { AssetProcessorFactory } from '../database-adapters/couchDB/processors/AssetProcessorFactory';

@Injectable()
export class BlockProcessingService {
  public constructor(
    private readonly assetProcessorFactory: AssetProcessorFactory,
    private readonly blockReaderFactory: BlockReaderFactory
  ) {}

  public async processBlock(block: BlockInputInterface, channelName: string): Promise<number> {
    const blockReader = this.blockReaderFactory.create(block, Config.panopticonChaincodeName);
    const blockNumber = blockReader.getNumber();

    this.logStatus('Started ', blockNumber, channelName);

    try {
      for (const asset of blockReader.getAssets()) {
        const assetProcessor = this.assetProcessorFactory.create(asset);
        await assetProcessor.process(asset, channelName);

        Log.config.debug(`Processed asset '${asset.id}' in database`);
      }
    } catch (error) {
      this.logStatus('Error', blockNumber, channelName);
      Log.config.error(error);
    }

    this.logStatus('Finished', blockNumber, channelName);

    return blockNumber;
  }

  private logStatus(status: string, blockNumber: number, channelName: string): void {
    Log.config.debug(`${status} processing block '#${blockNumber}' for channel '${channelName}'.`);
  }
}
