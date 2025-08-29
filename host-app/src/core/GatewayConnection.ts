import { ChannelConnection } from './ChannelConnection';
import { Gateway, GrpcClient } from '@hyperledger/fabric-gateway';
import { ChannelConnectionDoesNotExistError } from './errors/ChannelConnectionDoesNotExistError';
import { Log } from '../utils/logger/Log';
import { setTimeout } from 'node:timers/promises';
import { FabricConnectorConfiguration } from '../FabricConnectorConfiguration';
import { ConnectivityState } from '@grpc/grpc-js/build/src/connectivity-state';

export class GatewayConnection {
  public constructor(
    public readonly gateway: Gateway,
    public readonly grpcClient: GrpcClient,
    public readonly peer: string,
    public readonly channelConnectionPool: Map<string, ChannelConnection>,
    public readonly config: FabricConnectorConfiguration
  ) {}

  public disconnect() {
    try {
      this.gateway.close();
    } catch (error) {
      Log.fabric.error(`Failed to disconnect gateway for peer: ${this.peer}`);
    }
  }

  public getChannelConnection(channelName: string): ChannelConnection {
    if (!this.channelConnectionPool.has(channelName)) {
      throw new ChannelConnectionDoesNotExistError(channelName);
    }

    return this.channelConnectionPool.get(channelName);
  }

  public async isActive(): Promise<boolean> {
    const tryToConnect = true;
    const startTime = Date.now();

    try {
      const grpcChannel = this.grpcClient.getChannel();
      // The first time that getConnectivityState with true fires the grpc connection
      // The other times that is fired it checks the connection status
      grpcChannel.getConnectivityState(tryToConnect);
      Log.fabric.debug(`Checking connection to peer: ${this.peer}`);
      while (Date.now() - startTime < this.config.peerConnectionCheckTimeOut) {
        if (grpcChannel.getConnectivityState(!tryToConnect) === ConnectivityState.READY) {
          Log.fabric.debug(`peer: ${this.peer} is connected`);
          return true;
        }

        await setTimeout(this.config.peerConnectionCheckInterval);
      }

      Log.fabric.error(`Failed to connect to peer: ${this.peer}`);
      return false;
    } catch (error) {
      Log.fabric.error(`Error while connecting to peer: ${this.peer}`);
      throw error;
    }
  }
}
