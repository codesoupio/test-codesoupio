import { Inject, Injectable } from '@nestjs/common';
import { Wallet } from 'fabric-network';
import { Log } from '../utils/logger/Log';
import { ConnectionProfileReader } from './ConnectionProfileReader';
import { FileSystemWallet } from './FileSystemWallet';
import { FabricCa } from './FabricCa';
import { ConnectionProfileInterface } from '../interfaces/connection-profile/ConnectionProfileInterface';
import { CertificateAuthorityInterface } from '../interfaces/connection-profile/CertificateAuthorityInterface';
import { validateSSL } from 'ssl-validator';
import { EnrollmentInterface } from '../interfaces/enrollment/EnrollmentInterface';
import { CertificateInterface } from '../interfaces/certificate/CertificateInterface';
import * as process from 'node:process';
import { FabricConnectorConfiguration } from '../FabricConnectorConfiguration';
import { FABRIC_CONNECTOR_CONFIGURATION } from './constants/Tokens';

@Injectable()
export class WalletHandler {
  public constructor(
    private readonly fileSystemWallet: FileSystemWallet,
    private readonly connectionProfileReader: ConnectionProfileReader,
    private readonly fabricCa: FabricCa,
    @Inject(FABRIC_CONNECTOR_CONFIGURATION) private readonly config: FabricConnectorConfiguration
  ) {}

  public async createWallet(): Promise<Wallet> {
    return this.fileSystemWallet.create();
  }

  public async setIdentities(
    wallet: Wallet,
    connectionProfiles: ConnectionProfileInterface[]
  ): Promise<void> {
    for (const connectionProfile of connectionProfiles) {
      try {
        const userIdentity = connectionProfile.identity.userEnrollmentId;
        const userEnrollmentSecret = connectionProfile.identity.userEnrollmentSecret;

        if (await this.identityExistsInWallet(wallet, userIdentity)) {
          Log.server.info(`An identity for the user ${userIdentity} already exists in the wallet.`);

          continue;
        }

        const mspid = this.connectionProfileReader.getMspId(connectionProfile);
        const caConnectionProfileData =
          this.connectionProfileReader.getCaConnectionProfileData(connectionProfile);

        await this.createIdentityInWallet(
          wallet,
          userIdentity,
          userEnrollmentSecret,
          mspid,
          caConnectionProfileData
        );
      } catch (error) {
        Log.fabric.error(`Failed to enroll application user with error: ${error}`);

        process.exit(1);
      }
    }
  }

  public async updateIdentities(
    wallet: Wallet,
    connectionProfiles: ConnectionProfileInterface[]
  ): Promise<void> {
    Log.fabric.info('Updating identities in wallet');

    for (const connectionProfile of connectionProfiles) {
      try {
        const userIdentity = connectionProfile.identity.userEnrollmentId;
        const userEnrollmentSecret = connectionProfile.identity.userEnrollmentSecret;

        const mspid = this.connectionProfileReader.getMspId(connectionProfile);
        const caConnectionProfileData =
          this.connectionProfileReader.getCaConnectionProfileData(connectionProfile);

        await this.updateIdentityInWallet(
          wallet,
          userIdentity,
          userEnrollmentSecret,
          mspid,
          caConnectionProfileData
        );
      } catch (error) {
        Log.fabric.error(`Failed to update identity for user with error: ${error}`);

        throw error;
      }
    }
  }

  public async identityExistsInWallet(wallet: Wallet, userEnrollmentId: string): Promise<boolean> {
    return !!(await wallet.get(userEnrollmentId));
  }

  private async createIdentityInWallet(
    wallet: Wallet,
    userEnrollmentId: string,
    userEnrollmentSecret: string,
    mspid: string,
    caConnectionProfileData: CertificateAuthorityInterface
  ): Promise<void> {
    const x509Identity = await this.fabricCa.enrollUser(
      userEnrollmentId,
      userEnrollmentSecret,
      mspid,
      caConnectionProfileData
    );

    await wallet.put(userEnrollmentId, x509Identity);

    Log.server.info(
      `Successfully enrolled application user ${userEnrollmentId} and imported it into the wallet.`
    );
  }

  private async updateIdentityInWallet(
    wallet: Wallet,
    userEnrollmentId: string,
    userEnrollmentSecret: string,
    mspid: string,
    caConnectionProfileData: CertificateAuthorityInterface
  ): Promise<void> {
    Log.fabric.info(`Updating identity for user: ${userEnrollmentId}`);

    const enrollment = (await wallet.get(userEnrollmentId)) as EnrollmentInterface;
    const cert: CertificateInterface = await validateSSL(enrollment.credentials.certificate);

    if (
      cert.certInfo.validity.end - Date.now() <
      this.config.certificateExpirationWindowInMilliseconds
    ) {
      const x509Identity = await this.fabricCa.enrollUser(
        userEnrollmentId,
        userEnrollmentSecret,
        mspid,
        caConnectionProfileData
      );

      await wallet.put(userEnrollmentId, x509Identity);

      const updatedCert = await validateSSL(x509Identity.credentials.certificate);
      Log.server.info(
        `Successfully updated identity for user ${userEnrollmentId} and imported it into the wallet. New expiration date: ${new Date(updatedCert.certInfo.validity.end).toISOString()}`
      );

      return;
    }

    console.log('cert.certInfo', enrollment.credentials.certificate);

    Log.server.info(`Identity for user ${userEnrollmentId} is still valid. Skipped update!`);
  }
}
