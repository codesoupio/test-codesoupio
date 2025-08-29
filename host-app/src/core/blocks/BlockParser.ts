import { common, ledger, msp, peer } from '@hyperledger/fabric-protos';
import { ReadWriteSetInputInterface } from './interfaces/fabric-block-input/ReadWriteSetInputInterface';
import { PayloadInputInterface } from './interfaces/fabric-block-input/PayloadInputInterface';
import { BlockInputInterface } from './interfaces/fabric-block-input/BlockInputInterface';
import { EndorserTransactionInputInterface } from './interfaces/fabric-block-input/EndorserTransactionInputInterface';
import { BlockReaderUtils } from './block-reader/BlockReaderUtils';
import { TransactionInputInterface } from './interfaces/fabric-block-input/TransactionInputInterface';
import { NamespaceReadWriteSetInputInterface } from './interfaces/fabric-block-input/NamespaceReadWriteSetInputInterface';
import { Log } from '../../utils/logger/Log';

export class BlockParser {
  public static parseBlock(block: common.Block): BlockInputInterface {
    try {
      const validationCodes = this.getTransactionValidationCodes(block);
      const header = BlockReaderUtils.assertDefined(block.getHeader(), 'Missing block header');

      return {
        getNumber: () => BigInt(header.getNumber()),
        getTransactions: BlockReaderUtils.cache(() =>
          this.getPayloads(block)
            .map((payload, i) =>
              this.parsePayload(
                payload,
                BlockReaderUtils.assertDefined(
                  validationCodes[i],
                  `Missing validation code index {String(i)}`
                )
              )
            )
            .filter((payload) => payload.isEndorserTransaction())
            .map(this.newTransaction)
        ),
        toProto: () => block
      };
    } catch (error) {
      Log.fabric.error(`Error while trying to process a block ${error.stack}`);

      throw error;
    }
  }

  private static parsePayload(payload: common.Payload, statusCode: number): PayloadInputInterface {
    const cachedChannelHeader = BlockReaderUtils.cache(() => this.getChannelHeader(payload));
    const isEndorserTransaction = (): boolean =>
      cachedChannelHeader().getType() === common.HeaderType.ENDORSER_TRANSACTION;

    return {
      getChannelHeader: cachedChannelHeader,
      getEndorserTransaction: () => {
        if (!isEndorserTransaction()) {
          throw new Error(`Unexpected payload type: ${String(cachedChannelHeader().getType())}`);
        }
        const transaction = peer.Transaction.deserializeBinary(payload.getData_asU8());
        return this.parseEndorserTransaction(transaction);
      },
      getSignatureHeader: BlockReaderUtils.cache(() => this.getSignatureHeader(payload)),
      getTransactionValidationCode: () => statusCode,
      isEndorserTransaction,
      isValid: () => statusCode === peer.TxValidationCode.VALID,
      toProto: () => payload
    };
  }

  private static parseEndorserTransaction(
    transaction: peer.Transaction
  ): EndorserTransactionInputInterface {
    return {
      getReadWriteSets: BlockReaderUtils.cache(() =>
        this.getChaincodeActionPayloads(transaction)
          .map((payload) =>
            BlockReaderUtils.assertDefined(payload.getAction(), 'Missing chaincode endorsed action')
          )
          .map((endorsedAction) => endorsedAction.getProposalResponsePayload_asU8())
          .map((bytes) => peer.ProposalResponsePayload.deserializeBinary(bytes))
          .map((responsePayload) =>
            peer.ChaincodeAction.deserializeBinary(responsePayload.getExtension_asU8())
          )
          .map((chaincodeAction) => chaincodeAction.getResults_asU8())
          .map((bytes) => ledger.rwset.TxReadWriteSet.deserializeBinary(bytes))
          .map(this.parseReadWriteSet)
      ),
      toProto: () => transaction
    };
  }

  private static newTransaction(payload: PayloadInputInterface): TransactionInputInterface {
    const transaction = payload.getEndorserTransaction();

    return {
      getChannelHeader: () => payload.getChannelHeader(),
      getCreator: () => {
        const creatorBytes = payload.getSignatureHeader().getCreator_asU8();
        const creator = msp.SerializedIdentity.deserializeBinary(creatorBytes);
        return {
          mspId: creator.getMspid(),
          credentials: creator.getIdBytes_asU8()
        };
      },
      getNamespaceReadWriteSets: () =>
        transaction
          .getReadWriteSets()
          .flatMap((readWriteSet) => readWriteSet.getNamespaceReadWriteSets()),
      getValidationCode: () => payload.getTransactionValidationCode(),
      isValid: () => payload.isValid(),
      toProto: () => payload.toProto()
    };
  }

  private static parseReadWriteSet(
    readWriteSet: ledger.rwset.TxReadWriteSet
  ): ReadWriteSetInputInterface {
    const parseNamespaceReadWriteSetCallBack = (
      nsReadWriteSet: ledger.rwset.NsReadWriteSet
    ): NamespaceReadWriteSetInputInterface => {
      return {
        getNamespace: () => nsReadWriteSet.getNamespace(),
        getReadWriteSet: BlockReaderUtils.cache(() =>
          ledger.rwset.kvrwset.KVRWSet.deserializeBinary(nsReadWriteSet.getRwset_asU8())
        ),
        toProto: () => nsReadWriteSet
      };
    };

    return {
      getNamespaceReadWriteSets: () =>
        readWriteSet.getNsRwsetList().map(parseNamespaceReadWriteSetCallBack),
      toProto: () => readWriteSet
    };
  }

  private static getTransactionValidationCodes(block: common.Block): Uint8Array {
    const metadata = BlockReaderUtils.assertDefined(block.getMetadata(), 'Missing block metadata');
    return BlockReaderUtils.assertDefined(
      metadata.getMetadataList_asU8()[common.BlockMetadataIndex.TRANSACTIONS_FILTER],
      'Missing transaction validation code'
    );
  }

  private static getPayloads(block: common.Block): common.Payload[] {
    return (block.getData()?.getDataList_asU8() ?? [])
      .map((bytes) => common.Envelope.deserializeBinary(bytes))
      .map((envelope) => envelope.getPayload_asU8())
      .map((bytes) => common.Payload.deserializeBinary(bytes));
  }

  private static getChannelHeader(payload: common.Payload): common.ChannelHeader {
    const header = BlockReaderUtils.assertDefined(payload.getHeader(), 'Missing payload header');
    return common.ChannelHeader.deserializeBinary(header.getChannelHeader_asU8());
  }

  private static getSignatureHeader(payload: common.Payload): common.SignatureHeader {
    const header = BlockReaderUtils.assertDefined(payload.getHeader(), 'Missing payload header');
    return common.SignatureHeader.deserializeBinary(header.getSignatureHeader_asU8());
  }

  private static getChaincodeActionPayloads(
    transaction: peer.Transaction
  ): peer.ChaincodeActionPayload[] {
    return transaction
      .getActionsList()
      .map((transactionAction) => transactionAction.getPayload_asU8())
      .map((bytes) => peer.ChaincodeActionPayload.deserializeBinary(bytes));
  }
}
