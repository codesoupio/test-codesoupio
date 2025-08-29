import { GatewayRequestInterface } from '../interfaces/gateway-request/GatewayRequestInterface';
import { Contract } from '@hyperledger/fabric-gateway';
import { Log } from '../utils/logger/Log';
import { TextDecoder } from 'util';

export class ContractConnection {
  private readonly utf8Decoder = new TextDecoder();

  public constructor(private readonly contract: Contract) {}

  public async invoke(gatewayRequest: GatewayRequestInterface): Promise<any> {
    try {
      const resultBytes = gatewayRequest.params
        ? await this.contract.submitTransaction(
            gatewayRequest.functionName,
            ...gatewayRequest.params
          )
        : await this.contract.submitTransaction(gatewayRequest.functionName);

      return this.utf8Decoder.decode(resultBytes);
    } catch (error) {
      Log.server.error(`Failed to submit transaction with error: ${error}`);
      throw error;
    }
  }

  public async query(gatewayRequest: GatewayRequestInterface): Promise<any> {
    try {
      const resultBytes = gatewayRequest.params
        ? await this.contract.evaluateTransaction(
            gatewayRequest.functionName,
            ...gatewayRequest.params
          )
        : await this.contract.evaluateTransaction(gatewayRequest.functionName);

      return this.utf8Decoder.decode(resultBytes) as any;
    } catch (error) {
      Log.server.error(`Failed to evaluate transaction with error: ${error}`);
      throw error;
    }
  }
}
