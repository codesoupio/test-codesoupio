import { AssetInterface } from './AssetInterface';
import { BaseAssetProcessorInterface } from './BaseAssetProcessorInterface';

export interface AssetProcessorFactoryInterface {
  create(asset: AssetInterface): BaseAssetProcessorInterface;
}
