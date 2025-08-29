import { common } from '@hyperledger/fabric-protos';
import { TransactionInputInterface } from './TransactionInputInterface';

export interface BlockInputInterface {
  getNumber(): bigint;

  getTransactions(): TransactionInputInterface[];

  toProto(): common.Block;
}
