import { ChaincodeResponseHandler, FabricConnectorInterface } from 'panopticon-fabric-connector';
import { Config } from '../../configuration/Config';

export class HealthChecksService {
  public constructor(
    private readonly fabricConnector: FabricConnectorInterface,
    private readonly chaincodeResponseHandler: ChaincodeResponseHandler
  ) {}

  public async verifyFabricConnection(): Promise<any> {
    const requestBody = {
      id: Config.baasAdminUserId,
      userEnrollmentId: Config.baasAppUserEnrollmentId,
      channelName: Config.baasAdminUserChannelName,
      chaincodeContract: Config.chaincodePingContract,
      functionName: Config.chaincodePingFunction,
      params: null
    };

    const chaincodeResponse = await this.fabricConnector.query(requestBody);

    return this.chaincodeResponseHandler.getResponse(chaincodeResponse);
  }

  public async verifyFabricConnections(): Promise<any> {
    return this.fabricConnector.verifyConnections();
  }
}
