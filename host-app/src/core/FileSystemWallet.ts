import { Inject, Injectable } from '@nestjs/common';
import { Wallet, Wallets } from 'fabric-network';
import * as path from 'path';
import { FabricConnectorConfiguration } from '../FabricConnectorConfiguration';
import { FABRIC_CONNECTOR_CONFIGURATION } from './constants/Tokens';

@Injectable()
export class FileSystemWallet {
  public constructor(
    @Inject(FABRIC_CONNECTOR_CONFIGURATION) private readonly config: FabricConnectorConfiguration
  ) {}

  public async create(): Promise<Wallet> {
    const walletPath = path.join(this.config.walletPath);
    return Wallets.newFileSystemWallet(walletPath);
  }
}
