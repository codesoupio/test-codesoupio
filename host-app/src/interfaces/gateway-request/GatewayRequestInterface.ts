import { FabricMethodEnum } from '../../core/enums/FabricMethodEnum';

export interface GatewayRequestInterface {
  userEnrollmentId: string;
  channelName: string;
  chaincodeContract: string;
  functionName: string;
  params?: any;
  requestMethod?: FabricMethodEnum;
}
