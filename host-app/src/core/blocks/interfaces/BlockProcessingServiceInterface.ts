import { BlockInputInterface } from './fabric-block-input/BlockInputInterface';

export interface BlockProcessingServiceInterface {
  processBlock(block: BlockInputInterface, channelName: string): Promise<number>;
}
