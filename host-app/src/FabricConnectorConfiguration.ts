import { FabricConnectorConfigurationInterface } from './interfaces';
import { GrpcOptionsInterface } from './interfaces/fabric-connector/GrpcOptionsInterface';

export class FabricConnectorConfiguration implements FabricConnectorConfigurationInterface {
  public readonly channelsExclusionList: string;
  public readonly chaincodePingFunction: string;
  public readonly connectionProfilesDirectory: string;
  public readonly connectionProfileFilePrefix: string;
  public readonly panopticonChaincodeName: string;
  public readonly contractsExclusionList: string;
  public readonly walletPath: string;
  public readonly peerConnectionCheckTimeOut: number;
  public readonly peerConnectionCheckInterval: number;
  public readonly certificateExpirationWindowInMilliseconds: number;
  public readonly queryPeerRequestTimeout: number;
  public readonly endorsePeerRequestTimeout: number;
  public readonly submitPeerRequestTimeout: number;
  public readonly commitPeerRequestTimeout: number;
  public readonly grpcOptions?: GrpcOptionsInterface;

  public constructor(config: FabricConnectorConfiguration) {
    this.channelsExclusionList = config.channelsExclusionList;
    this.chaincodePingFunction = config.chaincodePingFunction;
    this.connectionProfilesDirectory = config.connectionProfilesDirectory;
    this.connectionProfileFilePrefix = config.connectionProfileFilePrefix;
    this.panopticonChaincodeName = config.panopticonChaincodeName;
    this.contractsExclusionList = config.contractsExclusionList;
    this.walletPath = config.walletPath;
    this.peerConnectionCheckTimeOut = config.peerConnectionCheckTimeOut;
    this.peerConnectionCheckInterval = config.peerConnectionCheckInterval;
    this.certificateExpirationWindowInMilliseconds =
      config.certificateExpirationWindowInMilliseconds;
    this.queryPeerRequestTimeout = config.queryPeerRequestTimeout;
    this.endorsePeerRequestTimeout = config.endorsePeerRequestTimeout;
    this.submitPeerRequestTimeout = config.submitPeerRequestTimeout;
    this.commitPeerRequestTimeout = config.commitPeerRequestTimeout;
    this.grpcOptions = config.grpcOptions;
  }
}
