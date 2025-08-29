import { BlockEventService } from './core/blocks/BlockEventService';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { FabricConnector } from './FabricConnector';
import { EventsConfigurationInterface } from './core/blocks/interfaces/EventsConfigurationInterface';
import { FabricGracefulShutdownService } from './core/blocks/FabricGracefulShutdownService';
import { Log } from './utils/logger/Log';
import { CheckpointServiceInterface } from './core/blocks/interfaces/CheckpointServiceInterface';
import { CHECKPOINT_SERVICE, EVENTS_CONFIGURATION } from './core/constants/Tokens';

@Injectable()
export class FabricEventClient {
  private gatewayConnection: any;

  public constructor(
    @Inject(forwardRef(() => FabricConnector))
    private readonly fabricConnector: FabricConnector,
    @Inject(CHECKPOINT_SERVICE)
    private readonly checkpointService: CheckpointServiceInterface,
    private readonly blockEventService: BlockEventService,
    private readonly gracefulShutdownService: FabricGracefulShutdownService,
    @Inject(EVENTS_CONFIGURATION)
    private readonly eventsConfigurationInterface: EventsConfigurationInterface
  ) {}

  public async registerBlockEventListeners(): Promise<void> {
    if (!this.gatewayConnection || !(await this.gatewayConnection.isActive())) {
      this.gatewayConnection = await this.fabricConnector.getFirstActiveGatewayConnection();
      Log.fabric.info(`Using channel connections of peer ${this.gatewayConnection.peer} gateway`);
    }

    try {
      const startingBlockNumbersFromCurrentPositions =
        await this.checkpointService.getCurrentPositions();
      const channels = this.fabricConnector.getUniqueChannels();

      channels.forEach((channelName) => {
        if (!startingBlockNumbersFromCurrentPositions.get(channelName)) {
          startingBlockNumbersFromCurrentPositions.set(
            channelName,
            this.eventsConfigurationInterface.defaultStartingBlockNumber
          );
        }
      });

      await this.blockEventService.connect(
        startingBlockNumbersFromCurrentPositions,
        this.gatewayConnection
      );
    } catch (error) {
      Log.fabric.error(
        `Something went wrong during event registration. ${JSON.stringify(error.stack)}`
      );
      this.gracefulShutdownService.shutdownGateway(this.gatewayConnection);
    }
  }

  public unregisterBlockEventListeners(): void {
    this.blockEventService.disconnect();
  }
}
