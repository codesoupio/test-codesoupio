import { ReadWriteSetInputInterface } from './ReadWriteSetInputInterface';
import { peer } from '@hyperledger/fabric-protos';

export interface EndorserTransactionInputInterface {
  getReadWriteSets(): ReadWriteSetInputInterface[];

  toProto(): peer.Transaction;
}
