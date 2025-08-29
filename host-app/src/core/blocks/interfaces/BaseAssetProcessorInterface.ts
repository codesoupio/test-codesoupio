import { AssetInterface } from './AssetInterface';

export interface BaseAssetProcessorInterface {
  process(inputData: AssetInterface, channelName?: string): Promise<any>
}
