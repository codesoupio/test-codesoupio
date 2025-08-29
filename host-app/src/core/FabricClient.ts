import { Inject, Injectable } from '@nestjs/common';
import { Wallet } from 'fabric-network';
import { Log } from '../utils/logger/Log';
import { ConnectionProfileReader } from './ConnectionProfileReader';
import { IdentityNotFoundError } from './errors/IdentityNotFoundError';
import { OrganizationConnectionDoesNotExistError } from './errors/OrganizationConnectionDoesNotExistError';
import { OrganizationConnectionPoolFactory } from './factories/OrganizationConnectionPoolFactory';
import { OrganizationConnection } from './OrganizationConnection';
import { WalletHandler } from './WalletHandler';
import { ChaincodeResponseHandler } from '../utils/chaincode-response-handler/ChaincodeResponseHandler';
import { ChaincodeContractEnum } from './enums';
import { ConnectionProfileInterface, GatewayRequestInterface } from '../interfaces';
import { GatewayConnectionPoolFactory } from './factories/GatewayConnectionPoolFactory';
import { FABRIC_CONNECTOR_CONFIGURATION } from './constants/Tokens';
import { FabricConnectorConfiguration } from '../FabricConnectorConfiguration';
import { GatewayConnection } from './GatewayConnection';

@Injectable()
export class FabricClient {
  private organizationConnectionPool: Map<string, OrganizationConnection>;
  private connectionProfiles: ConnectionProfileInterface[];
  private wallet: Wallet;

  public constructor(
    private organizationConnectionPoolFactory: OrganizationConnectionPoolFactory,
    private readonly walletHandler: WalletHandler,
    private readonly connectionProfileReader: ConnectionProfileReader,
    private readonly chaincodeResponseHandler: ChaincodeResponseHandler,
    private readonly gatewayConnectionPoolFactory: GatewayConnectionPoolFactory,
    @Inject(FABRIC_CONNECTOR_CONFIGURATION) private config: FabricConnectorConfiguration
  ) {}

  public async init(): Promise<void> {
    this.wallet = await this.walletHandler.createWallet();
    this.connectionProfiles = this.connectionProfileReader.getConnectionProfiles();

    await this.walletHandler.setIdentities(this.wallet, this.connectionProfiles);

    this.organizationConnectionPool = await this.organizationConnectionPoolFactory.create(
      this.wallet,
      this.connectionProfiles
    );
  }

  public async updateIdentities(): Promise<void> {
    this.wallet = await this.walletHandler.createWallet();
    this.connectionProfiles = this.connectionProfileReader.getConnectionProfiles();

    return this.walletHandler.updateIdentities(this.wallet, this.connectionProfiles);
  }

  public async invoke(gatewayRequest: GatewayRequestInterface): Promise<any> {
    Log.fabric.info(
      `Start invoking '${gatewayRequest.chaincodeContract}' contract and '${gatewayRequest.functionName}' method`
    );

    await this.throwErrorIfIdentityDoesNotExist(gatewayRequest.userEnrollmentId);

    const organizationConnection = this.getOrganizationConnectionByUserEnrollmentId(
      gatewayRequest.userEnrollmentId
    );

    if (!organizationConnection) {
      throw new OrganizationConnectionDoesNotExistError(gatewayRequest.userEnrollmentId);
    }

    try {
      return await organizationConnection.invoke(gatewayRequest);
    } catch (error) {
      Log.fabric.error(`Failed to invoke fabric with error: ${error}`);

      throw error;
    }
  }

  public async query(gatewayRequest: GatewayRequestInterface): Promise<any> {
    Log.fabric.info(
      `Start querying '${gatewayRequest.chaincodeContract}' contract and '${gatewayRequest.functionName}' method`
    );

    await this.throwErrorIfIdentityDoesNotExist(gatewayRequest.userEnrollmentId);

    const organizationConnection = this.getOrganizationConnectionByUserEnrollmentId(
      gatewayRequest.userEnrollmentId
    );

    if (!organizationConnection) {
      throw new OrganizationConnectionDoesNotExistError(gatewayRequest.userEnrollmentId);
    }
    try {
      return await organizationConnection.query(gatewayRequest);
    } catch (error) {
      Log.fabric.error(`Failed to query fabric with error: ${error}`);

      throw error;
    }
  }

  public async verifyConnections(): Promise<any> {
    await this.verifyOrganizationConnections();
    return this.verifyChaincodeConnections();
  }

  public async verifyOrganizationConnections(): Promise<void> {
    for (const organizationConnection of Array.from(this.organizationConnectionPool.values())) {
      Log.fabric.info(
        `Start verifying connection for organization: ${organizationConnection.connectionProfile.client.organization}`
      );

      if (
        !(await this.gatewayConnectionPoolFactory.verifyAndUpdate(
          organizationConnection.gatewayConnectionPool,
          organizationConnection.connectionProfile,
          this.wallet
        ))
      ) {
        Log.fabric.error(
          `Cannot establish connection for organization: ${organizationConnection.connectionProfile.client.organization}!`
        );
      }
    }
  }

  public refreshOrganizationGatewayConnectionPool() {}

  public async verifyOrganizationConnection(organization: string): Promise<boolean> {
    const organizationConnection = this.organizationConnectionPool.get(organization);

    return this.gatewayConnectionPoolFactory.verifyAndUpdate(
      organizationConnection.gatewayConnectionPool,
      organizationConnection.connectionProfile,
      this.wallet
    );
  }

  public async verifyChaincodeConnections(): Promise<any> {
    const connectionRequests = Array.from(this.organizationConnectionPool.values()).reduce(
      (accumulatedOrganizationConnectionRequests, organizationConnection) => {
        Log.fabric.debug(
          `Start verifying connection for organization: ${organizationConnection.connectionProfile.client.organization}`
        );

        const organizationConnectionRequests =
          this.createConnectionRequestsForOrganization(organizationConnection);

        return accumulatedOrganizationConnectionRequests.concat(organizationConnectionRequests);
      },
      []
    );

    const verificationResponses = [];
    for (const connectionRequest of connectionRequests) {
      const verificationResponse = await connectionRequest;

      verificationResponses.push(verificationResponse);
    }

    return this.getVerificationResponsesFromBuffer(verificationResponses);
  }

  public getUniqueChannels(): string[] {
    const channels = new Set<string>();
    for (const gatewayConnection of this.getGatewayConnections()) {
      for (const channel of gatewayConnection.channelConnectionPool.keys()) {
        channels.add(channel);
      }
    }

    return [...channels];
  }

  public getGatewayConnections(): GatewayConnection[] {
    const gatewayConnections = new Set<GatewayConnection>();
    for (const organizationConnection of this.organizationConnectionPool.values()) {
      for (const gatewayConnection of organizationConnection.gatewayConnectionPool.values()) {
        gatewayConnections.add(gatewayConnection);
      }
    }

    return [...gatewayConnections];
  }

  private createConnectionRequestsForOrganization(
    organizationConnection: OrganizationConnection
  ): any[] {
    let organizationConnectionRequests = [];

    for (const channel of organizationConnection
      .getFirstGatewayConnection()
      .channelConnectionPool.keys()) {
      const channelConnectionRequests = this.createConnectionRequestsForChannel(
        channel,
        organizationConnection
      );
      Log.fabric.debug(`Start verifying connection for channel: ${channel}`);

      organizationConnectionRequests =
        organizationConnectionRequests.concat(channelConnectionRequests);
    }

    return organizationConnectionRequests;
  }

  private createConnectionRequestsForChannel(
    channel: string,
    organizationConnection: OrganizationConnection
  ): any[] {
    const channelConnectionRequests = [];
    for (const contract of this.getContractsFromOrganizationConnection(
      channel,
      organizationConnection
    ) as ChaincodeContractEnum[]) {
      Log.fabric.debug(`Start verifying connection for contract: ${contract}`);

      const queryRequest = {
        channelName: channel,
        chaincodeContract: contract,
        functionName: this.config.chaincodePingFunction
      };

      const contractConnectionRequest = organizationConnection.query(
        queryRequest as GatewayRequestInterface
      );
      channelConnectionRequests.push(contractConnectionRequest);
    }

    return channelConnectionRequests;
  }

  private getVerificationResponsesFromBuffer(verificationResponses: any): any[] {
    const verificationMessages = [];
    for (const verificationResponse of verificationResponses) {
      const verificationMessage = this.chaincodeResponseHandler.getResponse(verificationResponse);

      verificationMessages.push(verificationMessage);
    }

    return verificationMessages;
  }

  private getOrganizationConnectionByUserEnrollmentId(
    userEnrollmentId: string
  ): OrganizationConnection {
    const organizationNames = Array.from(this.organizationConnectionPool.keys());
    for (const organizationName of organizationNames) {
      const organizationConnection = this.organizationConnectionPool.get(organizationName);

      if (organizationConnection.connectionProfile.identity.userEnrollmentId === userEnrollmentId) {
        return organizationConnection;
      }
    }

    return undefined;
  }

  private async throwErrorIfIdentityDoesNotExist(userEnrollmentId: string): Promise<void> {
    if (!(await this.walletHandler.identityExistsInWallet(this.wallet, userEnrollmentId))) {
      Log.config.error(`Identity ${userEnrollmentId} does not exist in the wallet`);

      throw new IdentityNotFoundError(userEnrollmentId);
    }
  }

  private getContractsFromOrganizationConnection(
    channel: string,
    organizationConnection: OrganizationConnection
  ): string[] {
    return [
      ...organizationConnection
        .getFirstGatewayConnection()
        .channelConnectionPool.get(channel)
        .getAllContractNames()
    ];
  }
}
