import { AssetInterface, BaseAssetProcessorInterface } from 'panopticon-fabric-connector';

export interface AssetProcessorFactoryInterface {
  create(asset: AssetInterface): BaseAssetProcessorInterface;
}
