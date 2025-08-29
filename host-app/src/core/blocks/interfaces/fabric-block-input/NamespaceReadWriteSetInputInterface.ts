import { ledger } from '@hyperledger/fabric-protos';

export interface NamespaceReadWriteSetInputInterface {
  getNamespace(): string;

  getReadWriteSet(): ledger.rwset.kvrwset.KVRWSet;

  toProto(): ledger.rwset.NsReadWriteSet;
}
