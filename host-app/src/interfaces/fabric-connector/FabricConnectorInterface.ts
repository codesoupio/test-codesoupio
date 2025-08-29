import { GatewayRequestInterface } from '../gateway-request/GatewayRequestInterface';

export interface FabricConnectorInterface {
  init(): Promise<void>;
  updateIdentities(): Promise<void>;
  invoke(gatewayRequest: GatewayRequestInterface): Promise<any>;
  query(gatewayRequest: GatewayRequestInterface): Promise<any>;
  verifyConnections(): Promise<any>;
}
