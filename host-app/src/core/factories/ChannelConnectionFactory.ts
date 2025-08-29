import { ChannelConnection } from '../ChannelConnection';
import { Gateway, Network } from '@hyperledger/fabric-gateway';
import { Inject, Injectable } from '@nestjs/common';
import { FabricConnectorConfiguration } from '../../FabricConnectorConfiguration';
import { ContractConnection } from '../ContractConnection';
import { ChannelInformationInterface } from '../../interfaces/connection-profile/ChannelInformationInterface';
import { FABRIC_CONNECTOR_CONFIGURATION } from '../constants/Tokens';

@Injectable()
export class ChannelConnectionFactory {
  public constructor(
    @Inject(FABRIC_CONNECTOR_CONFIGURATION) private readonly config: FabricConnectorConfiguration
  ) {}

  public async create(
    channel: ChannelInformationInterface,
    gateway: Gateway
  ): Promise<ChannelConnection> {
    const network = gateway.getNetwork(channel.id);
    const contractConnections = await this.createContractConnections(channel, network);

    return new ChannelConnection(contractConnections, network);
  }

  private async createContractConnections(
    channel: ChannelInformationInterface,
    network: Network
  ): Promise<Map<string, ContractConnection>> {
    const contractConnectionPool = new Map<string, ContractConnection>();

    for (const contract of channel.contracts) {
      if (this.isContractInExclusionList(contract)) {
        continue;
      }

      const connectedContract = network.getContract(this.config.panopticonChaincodeName, contract);
      const contractConnection = new ContractConnection(connectedContract);

      contractConnectionPool.set(contract, contractConnection);
    }

    return contractConnectionPool;
  }

  private isContractInExclusionList(contract: string): boolean {
    const contractsExclusionList = JSON.parse(this.config.contractsExclusionList);

    return !!contractsExclusionList.find((channelName) => channelName === contract);
  }
}
