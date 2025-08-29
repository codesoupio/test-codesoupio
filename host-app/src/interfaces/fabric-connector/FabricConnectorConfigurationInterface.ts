import { GrpcOptionsInterface } from './GrpcOptionsInterface';

export interface FabricConnectorConfigurationInterface {
  channelsExclusionList: string;
  chaincodePingFunction: string;
  connectionProfilesDirectory: string;
  connectionProfileFilePrefix: string;
  panopticonChaincodeName: string;
  contractsExclusionList: string;
  walletPath: string;
  peerConnectionCheckTimeOut: number;
  peerConnectionCheckInterval: number;
  certificateExpirationWindowInMilliseconds: number;
  queryPeerRequestTimeout: number;
  endorsePeerRequestTimeout: number;
  submitPeerRequestTimeout: number;
  commitPeerRequestTimeout: number;
  grpcOptions?: GrpcOptionsInterface;
}
