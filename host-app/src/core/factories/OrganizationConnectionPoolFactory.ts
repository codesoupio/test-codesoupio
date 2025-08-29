import { Injectable } from '@nestjs/common';
import { Wallet } from 'fabric-network';
import { ConnectionProfileInterface } from '../../interfaces/connection-profile/ConnectionProfileInterface';
import { OrganizationConnection } from '../OrganizationConnection';
import { OrganizationConnectionFactory } from './OrganizationConnectionFactory';

@Injectable()
export class OrganizationConnectionPoolFactory {
  public constructor(
    private readonly organizationConnectionFactory: OrganizationConnectionFactory
  ) {}

  public async create(
    wallet: Wallet,
    connectionProfiles: ConnectionProfileInterface[]
  ): Promise<Map<string, OrganizationConnection>> {
    const pool = new Map<string, OrganizationConnection>();
    for (const connectionProfile of connectionProfiles) {
      const organizationConnection = await this.organizationConnectionFactory.create(
        connectionProfile,
        wallet
      );

      pool.set(connectionProfile.client.organization, organizationConnection);
    }

    return pool;
  }
}
