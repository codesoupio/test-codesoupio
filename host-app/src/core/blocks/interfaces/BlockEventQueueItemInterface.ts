import { BlockInputInterface } from './fabric-block-input/BlockInputInterface';

export interface BlockEventQueueItemInterface {
  channelName: string;
  blockEvent: BlockInputInterface;
}
