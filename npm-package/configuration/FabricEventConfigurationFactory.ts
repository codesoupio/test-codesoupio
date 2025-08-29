import { EventsConfigurationInterface } from 'panopticon-fabric-connector';

import { Config } from './Config';

export class EventsConfigurationFactory {
  public static create(): EventsConfigurationInterface {
    return {
      maxEventQueueSize: Config.maxEventQueueSize,
      chaincodeName: Config.panopticonChaincodeName,
      defaultStartingBlockNumber: Config.defaultStartingBlockNumber,
      writeLockIntervalInMilliseconds: Config.checkWriteLockIsReleasedIntervalInMilliseconds
    };
  }
}
