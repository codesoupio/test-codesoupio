import { Injectable } from '@nestjs/common';
import { Log } from './utils/logger/Log';
import { FabricClient } from './core/FabricClient';
import { FabricConnectorInterface, GatewayRequestInterface } from './interfaces';
import * as process from 'node:process';
import { ExitCodeEnum } from './core/ExitCodeEnum';
import { GatewayConnection } from './core/GatewayConnection';
import { FabricEventClient } from './FabricEventClient';

@Injectable()
export class FabricConnector implements FabricConnectorInterface {
  public constructor(
    private readonly fabricClient: FabricClient,
    private readonly fabricEventClient: FabricEventClient
  ) {}

  public async init() {
    return this.fabricClient.init();
  }

  public async updateIdentities(): Promise<void> {
    try {
      return await this.fabricClient.updateIdentities();
    } catch (error) {
      Log.server.error(`Failed to update identities with error: ${error}`);
      process.exit(ExitCodeEnum.Failure);
    }
  }

  public async invoke(gatewayRequest: GatewayRequestInterface) {
    const gatewayParams = gatewayRequest.params ? JSON.stringify(gatewayRequest.params) : '';

    try {
      const response = await this.fabricClient.invoke(gatewayRequest);

      Log.fabric.info(
        `Invoking '${gatewayRequest.chaincodeContract}' contract and '${gatewayRequest.functionName}' method 
            with parameters: ${gatewayParams} responded successfully`
      );

      return response;
    } catch (error) {
      Log.fabric.error(
        `Invoking '${gatewayRequest.chaincodeContract}' contract and '${gatewayRequest.functionName}' method 
            with parameters: ${gatewayParams} failed with error: ${error}`
      );

      throw error;
    }
  }

  public async query(gatewayRequest: GatewayRequestInterface) {
    const gatewayParams = gatewayRequest.params ? JSON.stringify(gatewayRequest.params) : '';

    try {
      const response = await this.fabricClient.query(gatewayRequest);

      Log.fabric.debug(
        `Querying '${gatewayRequest.chaincodeContract}' contract and '${gatewayRequest.functionName}' method 
            with parameters: ${gatewayParams} responded successfully`
      );

      return response;
    } catch (error) {
      Log.fabric.error(
        `Querying '${gatewayRequest.chaincodeContract}' contract and '${gatewayRequest.functionName}' method 
            with parameters: ${gatewayParams} failed with error: ${error}`
      );

      throw error;
    }
  }

  public async registerBlockEventListeners() {
    await this.fabricEventClient.registerBlockEventListeners();
  }

  public getUniqueChannels(): string[] {
    return this.fabricClient.getUniqueChannels();
  }

  public async getFirstActiveGatewayConnection(): Promise<GatewayConnection> {
    await this.fabricClient.verifyOrganizationConnections();
    const activeGatewayConnections = this.fabricClient.getGatewayConnections();
    if (activeGatewayConnections.length === 0) {
      throw new Error('No available gateway connections found.');
    }

    return activeGatewayConnections[0];
  }

  public async verifyConnections(): Promise<any> {
    try {
      Log.fabric.debug('Start verifying connections');

      return await this.fabricClient.verifyConnections();
    } catch (error) {
      Log.fabric.error(`Verifying connections failed with error: ${error}`);

      throw error;
    }
  }
}
