import { ContractConnection } from './ContractConnection';
import { ContractConnectionDoesNotExistError } from './errors/ContractConnectionDoesNotExistError';
import { Network } from '@hyperledger/fabric-gateway';

export class ChannelConnection {
  public constructor(
    public readonly contractConnectionPool: Map<string, ContractConnection>,
    public readonly network: Network
  ) {}

  public getContractConnection(contract: string): ContractConnection {
    if (!this.contractConnectionPool.has(contract)) {
      throw new ContractConnectionDoesNotExistError(contract);
    }

    return this.contractConnectionPool.get(contract);
  }

  public getAllContractNames(): string[] {
    return [...this.contractConnectionPool.keys()];
  }
}
