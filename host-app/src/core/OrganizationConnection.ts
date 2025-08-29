import { ContractConnection } from './ContractConnection';
import { ConnectionProfileInterface } from '../interfaces';
import { GatewayRequestInterface } from '../interfaces';
import { Log } from '../utils/logger/Log';
import { GatewayConnection } from './GatewayConnection';
import { Status } from '@grpc/grpc-js/build/src/constants';

export class OrganizationConnection {
  public constructor(
    public readonly connectionProfile: ConnectionProfileInterface,
    public readonly gatewayConnectionPool: Map<string, GatewayConnection>
  ) {}

  public async invoke(gatewayRequest: GatewayRequestInterface): Promise<any> {
    let activePeers = this.getActivePeerNames();
    while (activePeers.length > 0) {
      const { selectedPeerName, selectedGatewayConnection, remainingActivePeers } =
        this.getLoadBalancedGatewayConnections(activePeers);
      if (!selectedGatewayConnection) {
        break;
      }

      Log.fabric.debug(`Invoking with peer: ${selectedPeerName}`);

      try {
        return await this.getContractConnection(gatewayRequest, selectedGatewayConnection).invoke(
          gatewayRequest
        );
      } catch (error) {
        if (error?.code !== Status.UNAVAILABLE) {
          Log.server.error(`Failed to invoke with peer ${selectedPeerName}with error: ${error}`);

          throw error;
        }

        Log.fabric.error(
          `Peer ${selectedPeerName} is not available. Will be removed from the gateway connection pool.`
        );
        this.gatewayConnectionPool.delete(selectedPeerName);
        if ([...this.gatewayConnectionPool.keys()].length > 0) {
          Log.server.info('Retrying with remaining peers');
        }
        activePeers = remainingActivePeers;
      }
    }

    throw new Error('Invoke error. There are no active gateway connections');
  }

  public async query(gatewayRequest: GatewayRequestInterface): Promise<any> {
    let activePeers = this.getActivePeerNames();
    while (activePeers.length > 0) {
      const { selectedPeerName, selectedGatewayConnection, remainingActivePeers } =
        this.getLoadBalancedGatewayConnections(activePeers);
      if (!selectedGatewayConnection) {
        break;
      }

      try {
        return await this.getContractConnection(gatewayRequest, selectedGatewayConnection).query(
          gatewayRequest
        );
      } catch (error) {
        if (error?.code !== Status.UNAVAILABLE) {
          Log.server.error(`Failed to invoke with peer ${selectedPeerName}with error: ${error}`);

          throw error;
        }

        Log.fabric.error(
          `Peer ${selectedPeerName} is not available. Is being remove from the gateway connection pool.`
        );
        this.gatewayConnectionPool.delete(selectedPeerName);
        if ([...this.gatewayConnectionPool.keys()].length > 0) {
          Log.server.info('Retrying with remaining peers');
        }
        activePeers = remainingActivePeers;
      }
    }

    throw new Error('Query error. There are no active gateway connections');
  }

  public getActivePeerNames(): string[] {
    return [...this.gatewayConnectionPool.keys()];
  }

  public getFirstGatewayConnection(): GatewayConnection {
    return [...this.gatewayConnectionPool.values()][0];
  }

  private getContractConnection(
    gatewayRequest: GatewayRequestInterface,
    gatewayConnection: GatewayConnection
  ): ContractConnection {
    return gatewayConnection
      .getChannelConnection(gatewayRequest.channelName)
      .getContractConnection(gatewayRequest.chaincodeContract);
  }

  private getLoadBalancedGatewayConnections(peerNames?: string[]):
    | {
        selectedPeerName: string;
        selectedGatewayConnection: GatewayConnection;
        remainingActivePeers: string[];
      }
    | undefined {
    if (Array.isArray(peerNames) && peerNames?.length === 0) {
      return undefined;
    }

    const peers = peerNames || this.getActivePeerNames();
    const randomIndex = Math.floor(Math.random() * peers.length);
    const selectedPeerName = peers[randomIndex];
    const selectedGatewayConnection = this.gatewayConnectionPool.get(selectedPeerName);
    const remainingPeers = peers?.filter((peer, index) => index !== randomIndex);

    return { selectedPeerName, selectedGatewayConnection, remainingActivePeers: remainingPeers };
  }
}
