import { Provider } from '@nestjs/common';
import { AssetProcessorFactory } from '../database-adapters/couchDB/processors/AssetProcessorFactory';
import { BlockProcessingService } from './BlockProcessingService';
import { BlockProcessingServiceInterface, BlockReaderFactory } from 'panopticon-fabric-connector';

export class BlockProcessingServiceProviderFactory {
  public static provideProcessor(): Provider {
    return {
      provide: BlockProcessingService,
      useFactory: (
        assetProcessorFactory: AssetProcessorFactory,
        blockReaderFactory: BlockReaderFactory
      ): BlockProcessingServiceInterface =>
        new BlockProcessingService(assetProcessorFactory, blockReaderFactory),
      inject: [AssetProcessorFactory, BlockReaderFactory]
    };
  }
}
