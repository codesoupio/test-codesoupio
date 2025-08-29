import { ledger } from '@hyperledger/fabric-protos';

import { WriteSetsEntityInterface } from '../interfaces/fabric-block/WriteSetsEntityInterface';
import { AssetInterface } from '../interfaces/AssetInterface';
import { WriteSetValuesWithTimestampInterface } from '../interfaces/fabric-block/WriteSetValuesWithTimestampInterface';
import { BlockInputInterface } from '../interfaces/fabric-block-input/BlockInputInterface';
import { BlockReaderUtils } from './BlockReaderUtils';
import { TransactionInputInterface } from '../interfaces/fabric-block-input/TransactionInputInterface';

export class BlockReader {
  public constructor(
    private readonly block: BlockInputInterface,
    private readonly chaincodeName: string
  ) {}

  public getNumber(): number {
    return Number(this.block.getNumber());
  }

  public getAssets(): AssetInterface[] {
    const txs: TransactionInputInterface[] = this.block
      .getTransactions()
      .filter((transaction) => transaction.isValid());
    const writes = this.getRelevantWriteSetsWithTimestamp(txs);
    return this.getAssetsFromWrites(writes);
  }

  public getRelevantWriteSetsWithTimestamp(
    transactions: TransactionInputInterface[]
  ): WriteSetValuesWithTimestampInterface[] {
    if (!transactions?.length) return [];

    const outPut: WriteSetValuesWithTimestampInterface[] = [];

    for (const transaction of transactions) {
      const channelHeader = transaction.getChannelHeader();
      const timestamp = BlockReaderUtils.toJsDate(channelHeader.getTimestamp());

      for (const namespaceReadWriteSet of transaction.getNamespaceReadWriteSets()) {
        if (namespaceReadWriteSet.getNamespace() !== this.chaincodeName) continue;

        const keyValueReadWriteSet: ledger.rwset.kvrwset.KVRWSet =
          namespaceReadWriteSet.getReadWriteSet();
        for (const keyValueWrite of keyValueReadWriteSet.getWritesList()) {
          const write: WriteSetsEntityInterface = {
            key: keyValueWrite.getKey(),
            is_delete: keyValueWrite.getIsDelete(),
            value: Buffer.from(keyValueWrite.getValue_asU8()).toString() // Uint8Array
          };
          outPut.push({ timestamp: timestamp, writeValue: write });
        }
      }
    }

    return outPut;
  }

  private getAssetsFromWrites(
    writeSetValuesWithTimestamp: WriteSetValuesWithTimestampInterface[]
  ): AssetInterface[] {
    return writeSetValuesWithTimestamp.map((writeSetValuesWithTimeStamp): AssetInterface => {
      const stringifiedWriteValue = writeSetValuesWithTimeStamp.writeValue.value;
      const parsed = stringifiedWriteValue
        ? BlockReaderUtils.tryJsonParse(stringifiedWriteValue)
        : {};

      return {
        _id: writeSetValuesWithTimeStamp.writeValue.key,
        blockHeight: this.getNumber(),
        timestamp: writeSetValuesWithTimeStamp.timestamp,
        isDelete: writeSetValuesWithTimeStamp.writeValue.is_delete,
        bufferValue: stringifiedWriteValue,
        ...parsed
      } as any as AssetInterface;
    });
  }
}
