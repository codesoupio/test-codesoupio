import { ChannelInformationInterface } from './ChannelInformationInterface';

export interface ClientInterface {
  organization: string;
  channels: ChannelInformationInterface[];
}
