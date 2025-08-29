import { Wallet } from 'fabric-network';
import { Injectable } from '@nestjs/common';
import { ConnectionProfileReader } from '../ConnectionProfileReader';
import { GatewayConnectionFactory } from './GatewayConnectionFactory';
import { GatewayConnection } from '../GatewayConnection';
import { Log } from '../../utils/logger/Log';
import { ConnectionProfileInterface } from '../../interfaces/connection-profile/ConnectionProfileInterface';

@Injectable()
export class GatewayConnectionPoolFactory {
  public constructor(
    private readonly connectionProfileReader: ConnectionProfileReader,
    private readonly gatewayConnectionFactory: GatewayConnectionFactory
  ) {}

  public async create(connectionProfile: ConnectionProfileInterface, wallet: Wallet): Promise<any> {
    const gatewayConnectionPool = new Map<string, any>();
    const peers = this.connectionProfileReader.getPeers(connectionProfile);

    const setGatewayConnectionPromises = peers.map((peer) =>
      this.setGatewayConnection(connectionProfile, peer, wallet, gatewayConnectionPool)
    );

    await Promise.all(setGatewayConnectionPromises);

    return gatewayConnectionPool;
  }

  public async verifyAndUpdate(
    gatewayConnectionPool: Map<string, GatewayConnection>,
    connectionProfile: any,
    wallet: Wallet
  ): Promise<boolean> {
    const zeroActivePeers = 0;
    const expectedPeers = this.connectionProfileReader.getPeers(connectionProfile);

    for (const peer of expectedPeers) {
      if (!gatewayConnectionPool.has(peer)) {
        const newGatewayConnection = await this.createGatewayConnection(
          connectionProfile,
          peer,
          wallet
        );

        if (!(await newGatewayConnection.isActive())) {
          continue;
        }

        Log.fabric.info(`Adding peer ${peer} to the gateway pool`);
        gatewayConnectionPool.set(peer, newGatewayConnection);

        continue;
      }

      const gatewayConnection = gatewayConnectionPool.get(peer);
      if (await gatewayConnection.isActive()) {
        continue;
      }

      this.removePeer(gatewayConnection, peer, gatewayConnectionPool);
    }

    const activePeers = [...gatewayConnectionPool.keys()]?.length;
    const expectedActivePeers = expectedPeers.length;
    Log.fabric.info(`${activePeers}/${expectedActivePeers} gateway connections are active`);

    return activePeers !== zeroActivePeers;
  }

  private removePeer(
    gatewayConnection: GatewayConnection,
    peer: string,
    gatewayConnectionPool: Map<string, GatewayConnection>
  ) {
    try {
      Log.fabric.error(`Removing peer ${peer} from the gateway pool`);
      gatewayConnectionPool.delete(peer);
      gatewayConnection.disconnect();
    } catch (error) {
      Log.fabric.error(`Failed to remove peer ${peer} with error: ${error}`);
    }
  }

  private async setGatewayConnection(
    connectionProfile: any,
    peer: string,
    wallet: Wallet,
    gatewayConnectionPool: Map<string, GatewayConnection>
  ): Promise<void> {
    const gatewayConnection = await this.createGatewayConnection(connectionProfile, peer, wallet);
    if (!(await gatewayConnection.isActive())) {
      return;
    }

    gatewayConnectionPool.set(peer, gatewayConnection);
  }

  private createGatewayConnection(connectionProfile: ConnectionProfileInterface, peerName: string, wallet: Wallet): Promise<GatewayConnection> {
    const peerData = this.connectionProfileReader.getPeerConnectionProfileData(
      connectionProfile,
      peerName
    );
    return this.gatewayConnectionFactory.create(peerData, peerName, connectionProfile, wallet);
  }
}
