import { ledger } from '@hyperledger/fabric-protos';
import { NamespaceReadWriteSetInputInterface } from './NamespaceReadWriteSetInputInterface';

export interface ReadWriteSetInputInterface {
  getNamespaceReadWriteSets(): NamespaceReadWriteSetInputInterface[];

  toProto(): ledger.rwset.TxReadWriteSet;
}
