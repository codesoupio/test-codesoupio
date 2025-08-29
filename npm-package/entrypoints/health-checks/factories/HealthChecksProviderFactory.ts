import { Provider } from '@nestjs/common';
import {
  FabricConnectorInterface,
  FabricConnector,
  ChaincodeResponseHandler
} from 'panopticon-fabric-connector';
import { HealthChecksService } from '../HealthChecksService';

export class HealthChecksProviderFactory {
  public static provideHealthChecks(): Provider {
    return {
      provide: HealthChecksService,
      useFactory: (
        fabricConnectorInterface: FabricConnectorInterface,
        chaincodeResponseHandler: ChaincodeResponseHandler
      ) => new HealthChecksService(fabricConnectorInterface, chaincodeResponseHandler),
      inject: [FabricConnector, ChaincodeResponseHandler]
    };
  }
}
