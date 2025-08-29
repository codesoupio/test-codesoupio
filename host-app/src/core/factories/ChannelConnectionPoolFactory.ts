import { ConnectionProfileInterface } from '../../interfaces/connection-profile/ConnectionProfileInterface';
import { ChannelConnection } from '../ChannelConnection';
import { Inject, Injectable } from '@nestjs/common';
import { ChannelConnectionFactory } from './ChannelConnectionFactory';
import { Gateway } from '@hyperledger/fabric-gateway';
import { FabricConnectorConfiguration } from '../../FabricConnectorConfiguration';
import { FABRIC_CONNECTOR_CONFIGURATION } from '../constants/Tokens';

@Injectable()
export class ChannelConnectionPoolFactory {
  public constructor(
    private readonly channelConnectionFactory: ChannelConnectionFactory,
    @Inject(FABRIC_CONNECTOR_CONFIGURATION) private readonly config: FabricConnectorConfiguration
  ) {}

  public async create(
    connectionProfile: ConnectionProfileInterface,
    gateway: Gateway
  ): Promise<Map<string, ChannelConnection>> {
    const channelConnectionPool = new Map<string, ChannelConnection>();

    for (const channel of connectionProfile.client.channels) {
      if (this.isChannelInExclusionList(channel.id)) {
        continue;
      }
      const channelConnection = await this.channelConnectionFactory.create(channel, gateway);

      channelConnectionPool.set(channel.id, channelConnection);
    }

    return channelConnectionPool;
  }

  private isChannelInExclusionList(channel: string): boolean {
    const channelsExclusionList = JSON.parse(this.config.channelsExclusionList);

    return !!channelsExclusionList.find((channelName) => channelName === channel);
  }
}
