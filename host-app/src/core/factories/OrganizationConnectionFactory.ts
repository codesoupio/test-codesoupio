import { OrganizationConnection } from '../OrganizationConnection';
import { ConnectionProfileInterface } from '../../interfaces/connection-profile/ConnectionProfileInterface';
import { Injectable } from '@nestjs/common';
import { Wallet } from 'fabric-network';
import { GatewayConnectionPoolFactory } from './GatewayConnectionPoolFactory';

@Injectable()
export class OrganizationConnectionFactory {
  public constructor(private readonly gatewayConnectionPoolFactory: GatewayConnectionPoolFactory) {}

  public async create(
    connectionProfile: ConnectionProfileInterface,
    wallet: Wallet
  ): Promise<OrganizationConnection> {
    const gatewayConnectionPool = await this.gatewayConnectionPoolFactory.create(
      connectionProfile,
      wallet
    );

    return new OrganizationConnection(connectionProfile, gatewayConnectionPool);
  }
}
