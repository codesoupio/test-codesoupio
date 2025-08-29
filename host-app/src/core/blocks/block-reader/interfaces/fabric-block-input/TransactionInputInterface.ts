import { common } from '@hyperledger/fabric-protos';
import { Identity } from '@hyperledger/fabric-gateway';
import { NamespaceReadWriteSetInputInterface } from './NamespaceReadWriteSetInputInterface';

export interface TransactionInputInterface {
  getChannelHeader(): common.ChannelHeader;

  getCreator(): Identity;

  getValidationCode(): number;

  isValid(): boolean;

  getNamespaceReadWriteSets(): NamespaceReadWriteSetInputInterface[];

  toProto(): common.Payload;
}
