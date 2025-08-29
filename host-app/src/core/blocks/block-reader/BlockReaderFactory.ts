import { Injectable } from '@nestjs/common';
import { BlockReader } from './BlockReader';
import { BlockInputInterface } from '../interfaces/fabric-block-input/BlockInputInterface';

@Injectable()
export class BlockReaderFactory {
  public create(block: BlockInputInterface, chaincodeName: string): BlockReader {
    return new BlockReader(block, chaincodeName);
  }
}
