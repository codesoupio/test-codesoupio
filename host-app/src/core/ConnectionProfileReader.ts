import * as fs from 'fs';
import * as path from 'path';
import { Inject, Injectable } from '@nestjs/common';
import { FabricConnectorConfiguration } from '../FabricConnectorConfiguration';
import { ConnectionProfileInterface } from '../interfaces/connection-profile/ConnectionProfileInterface';
import { CertificateAuthorityInterface } from '../interfaces/connection-profile/CertificateAuthorityInterface';
import { OrganizationInterface } from '../interfaces/connection-profile/OrganizationInterface';
import { FabricNodeInterface } from '../interfaces/connection-profile/FabricNodeInterface';
import { FABRIC_CONNECTOR_CONFIGURATION } from './constants/Tokens';

@Injectable()
export class ConnectionProfileReader {
  public constructor(
    @Inject(FABRIC_CONNECTOR_CONFIGURATION) private readonly config: FabricConnectorConfiguration
  ) {}

  public getConnectionProfiles(): ConnectionProfileInterface[] {
    const connectionProfilesDir = this.config.connectionProfilesDirectory;
    const connectionProfileFilePrefix = this.config.connectionProfileFilePrefix;
    const connectionProfilePaths = this.getConnectionProfilePaths(
      connectionProfilesDir,
      connectionProfileFilePrefix
    );

    const connectionProfiles = [];
    for (const connectionProfilePath of connectionProfilePaths) {
      const connectionProfile: ConnectionProfileInterface = JSON.parse(
        fs.readFileSync(connectionProfilePath, 'utf8')
      );

      connectionProfiles.push(connectionProfile);
    }

    return connectionProfiles;
  }

  public getMspId(connectionProfile: ConnectionProfileInterface): string {
    const organizationsConnectionProfileData: OrganizationInterface =
      this.getOrganizationConnectionProfileData(connectionProfile);

    return organizationsConnectionProfileData.mspid;
  }

  public getPeers(connectionProfile: ConnectionProfileInterface): string[] {
    return this.getOrganizationConnectionProfileData(connectionProfile)?.peers;
  }

  public getCaConnectionProfileData(
    connectionProfile: ConnectionProfileInterface
  ): CertificateAuthorityInterface {
    const certificateAuthority = this.getCertificateAuthority(connectionProfile);

    return connectionProfile.certificateAuthorities[certificateAuthority];
  }

  public getConnectionProfileForOrganization(organization: string): ConnectionProfileInterface {
    const connectionProfiles = this.getConnectionProfiles();

    return connectionProfiles.find(
      (connectionProfile) => connectionProfile.client.organization === organization
    );
  }

  public getPeerConnectionProfileData(connectionProfile, peer: string): FabricNodeInterface {
    return connectionProfile.peers[peer];
  }

  private getCertificateAuthority(connectionProfile: ConnectionProfileInterface): string {
    const organizationsConnectionProfileData =
      this.getOrganizationConnectionProfileData(connectionProfile);
    const certificateAuthorityIndex = 0;

    return organizationsConnectionProfileData.certificateAuthorities[certificateAuthorityIndex];
  }

  private getConnectionProfilePaths(
    directoryPath: string,
    connectionProfileFilePrefix: string
  ): string[] {
    const files = fs.readdirSync(directoryPath);
    const connectionProfilePaths = [];
    files.forEach((file) => {
      if (file.includes(connectionProfileFilePrefix)) {
        connectionProfilePaths.push(path.join(directoryPath, file));
      }
    });

    return connectionProfilePaths;
  }

  private getOrganizationConnectionProfileData(connectionProfile: ConnectionProfileInterface): any {
    const organizationName = connectionProfile.client.organization;

    return connectionProfile.organizations[organizationName];
  }
}
