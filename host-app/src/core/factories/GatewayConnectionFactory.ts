import { Wallet, X509Identity } from 'fabric-network';
import {
  connect,
  ConnectOptions,
  hash,
  Identity,
  Signer,
  signers
} from '@hyperledger/fabric-gateway';
import * as grpc from '@grpc/grpc-js';
import { FabricNodeInterface } from '../../interfaces/connection-profile/FabricNodeInterface';
import { ConnectionProfileInterface } from '../../interfaces/connection-profile/ConnectionProfileInterface';
import * as crypto from 'crypto';
import { ConnectionProfileReader } from '../ConnectionProfileReader';
import { Inject, Injectable } from '@nestjs/common';
import { GatewayConnection } from '../GatewayConnection';
import { ChannelConnectionPoolFactory } from './ChannelConnectionPoolFactory';
import { FabricConnectorConfiguration } from '../../FabricConnectorConfiguration';
import { FABRIC_CONNECTOR_CONFIGURATION } from '../constants/Tokens';

@Injectable()
export class GatewayConnectionFactory {
  public constructor(
    private readonly channelConnectionPoolFactory: ChannelConnectionPoolFactory,
    private readonly connectionProfileReader: ConnectionProfileReader,
    @Inject(FABRIC_CONNECTOR_CONFIGURATION) private readonly config: FabricConnectorConfiguration
  ) {}

  public async create(
    peerConnectionData: FabricNodeInterface,
    peer: string,
    connectionProfile: any,
    wallet: Wallet
  ): Promise<GatewayConnection> {
    const grpcClient = await this.createGrpcConnection(peerConnectionData);

    const gatewayConnectionOptions: Readonly<ConnectOptions> = {
      ...(await this.setUpCrypto(wallet, connectionProfile)),
      client: grpcClient,
      hash: hash.sha256,
      evaluateOptions: () => {
        return { deadline: Date.now() + this.config.queryPeerRequestTimeout };
      },
      endorseOptions: () => {
        return { deadline: Date.now() + this.config.endorsePeerRequestTimeout };
      },
      submitOptions: () => {
        return { deadline: Date.now() + this.config.submitPeerRequestTimeout };
      },
      commitStatusOptions: () => {
        return { deadline: Date.now() + this.config.commitPeerRequestTimeout };
      }
    };

    const gateway = connect(gatewayConnectionOptions);

    const channelCollectionPool = await this.channelConnectionPoolFactory.create(
      connectionProfile,
      gateway
    );

    return new GatewayConnection(gateway, grpcClient, peer, channelCollectionPool, this.config);
  }

  private async createGrpcConnection(peerData: FabricNodeInterface): Promise<grpc.Client> {
    const tlsCredentials = grpc.credentials.createSsl(Buffer.from(peerData.tlsCACerts.pem));

    return new grpc.Client(peerData.url, tlsCredentials, {
      'grpc.ssl_target_name_override': peerData.host,
      ...this.config.grpcOptions
    });
  }

  private async setUpCrypto(
    wallet: Wallet,
    connectionProfile: ConnectionProfileInterface
  ): Promise<{ identity: Identity; signer: Signer }> {
    const mspId = this.connectionProfileReader.getMspId(connectionProfile);
    const identity = (await wallet.get(
      connectionProfile.identity.userEnrollmentId
    )) as X509Identity;
    return {
      identity: { mspId, credentials: Buffer.from(identity.credentials.certificate) },
      signer: signers.newPrivateKeySigner(crypto.createPrivateKey(identity.credentials.privateKey))
    };
  }
}
