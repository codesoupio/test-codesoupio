import { ProcessService } from '../../utils/ProcessService';
import { Injectable } from '@nestjs/common';
import { CloseableAsyncIterable } from '@hyperledger/fabric-gateway';
import { GatewayConnection } from '../GatewayConnection';
import { ExitCodeEnum } from '../ExitCodeEnum';
import { Log } from '../../utils/logger/Log';

@Injectable()
export class FabricGracefulShutdownService {
  public constructor(private readonly processService: ProcessService) {}

  public shutdownGateway(
    gatewayConnection?: GatewayConnection,
    streamConnection?: CloseableAsyncIterable<any>
  ) {
    try {
      streamConnection?.close?.();
      gatewayConnection?.disconnect?.();

      this.processService.exit(ExitCodeEnum.Failure);
    } catch (error) {
      Log.fabric.error(
        `Something went wrong while trying to exit gracefully ${JSON.stringify(error)}`
      );
      this.processService.exit(ExitCodeEnum.Failure);
    }
  }
}
