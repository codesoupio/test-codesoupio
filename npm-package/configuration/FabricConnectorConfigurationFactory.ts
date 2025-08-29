import { FabricConnectorConfigurationInterface } from 'panopticon-fabric-connector';
import { Config } from './Config';

export class FabricConnectorConfigurationFactory {
  public static create(): FabricConnectorConfigurationInterface {
    return {
      channelsExclusionList: Config.channelsExclusionList,
      chaincodePingFunction: Config.chaincodePingFunction,
      connectionProfilesDirectory: Config.connectionProfilesDirectory,
      connectionProfileFilePrefix: Config.connectionProfileFilePrefix,
      panopticonChaincodeName: Config.panopticonChaincodeName,
      contractsExclusionList: Config.contractsExclusionList,
      walletPath: Config.walletPath,
      peerConnectionCheckTimeOut: Config.peerConnectionCheckTimeOut,
      peerConnectionCheckInterval: Config.peerConnectionCheckInterval,
      certificateExpirationWindowInMilliseconds: Config.certificateExpirationWindowInMilliseconds,
      queryPeerRequestTimeout: Config.queryPeerRequestTimeout,
      endorsePeerRequestTimeout: Config.endorsePeerRequestTimeout,
      submitPeerRequestTimeout: Config.submitPeerRequestTimeout,
      commitPeerRequestTimeout: Config.commitPeerRequestTimeout,
      grpcOptions: Config.peerGrpcOptions
    };
  }
}
