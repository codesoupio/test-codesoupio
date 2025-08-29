import { common } from '@hyperledger/fabric-protos';
import { EndorserTransactionInputInterface } from './EndorserTransactionInputInterface';

export interface PayloadInputInterface {
  getChannelHeader(): common.ChannelHeader;

  getEndorserTransaction(): EndorserTransactionInputInterface;

  getSignatureHeader(): common.SignatureHeader;

  getTransactionValidationCode(): number;

  isEndorserTransaction(): boolean;

  isValid(): boolean;

  toProto(): common.Payload;
}
