import { ChannelConnection } from '../../core/ChannelConnection';
import { GatewayConnection } from '../../core/GatewayConnection';

export interface ChannelGatewayInterface {
  channelConnection: ChannelConnection;
  gatewayConnection: GatewayConnection;
}
