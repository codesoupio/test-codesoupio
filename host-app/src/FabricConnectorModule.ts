import { DynamicModule, Module, Provider } from '@nestjs/common';
import { FabricClient } from './core/FabricClient';
import { FabricConnectorConfiguration } from './FabricConnectorConfiguration';
import { EVENTS_CONFIGURATION, FABRIC_CONNECTOR_CONFIGURATION } from './core/constants/Tokens';
import { ChaincodeResponseHandler } from './utils/chaincode-response-handler/ChaincodeResponseHandler';
import { GatewayConnectionFactory } from './core/factories/GatewayConnectionFactory';
import { FabricConnector } from './FabricConnector';
import { FabricCa } from './core/FabricCa';
import { ChannelConnectionFactory } from './core/factories/ChannelConnectionFactory';
import { ChannelConnectionPoolFactory } from './core/factories/ChannelConnectionPoolFactory';
import { OrganizationConnectionFactory } from './core/factories/OrganizationConnectionFactory';
import { OrganizationConnectionPoolFactory } from './core/factories/OrganizationConnectionPoolFactory';
import { WalletHandler } from './core/WalletHandler';
import { FileSystemWallet } from './core/FileSystemWallet';
import { ConnectionProfileReader } from './core/ConnectionProfileReader';
import { GatewayConnectionPoolFactory } from './core/factories/GatewayConnectionPoolFactory';
import { BlockReaderFactory } from './core/blocks/block-reader/BlockReaderFactory';
import { BlockReader } from './core/blocks/block-reader/BlockReader';
import { BlockParser } from './core/blocks/BlockParser';
import { EventsConfigurationInterface } from './core/blocks/interfaces/EventsConfigurationInterface';
import { Mutex } from './utils/Mutex';
import { ProcessService } from './utils/ProcessService';
import { FabricEventClient } from './FabricEventClient';
import { BlockEventHandler } from './core/blocks/BlockEventHandler';
import { BlockProcessingScheduler } from './core/blocks/BlockProcessingScheduler';
import { FabricGracefulShutdownService } from './core/blocks/FabricGracefulShutdownService';
import { BlockEventService } from './core/blocks/BlockEventService';

@Module({})
export class FabricConnectorModule {
  public static forRoot(
    fabricConnectorConfiguration: FabricConnectorConfiguration,
    eventsConfiguration?: EventsConfigurationInterface,
    hostProviders?: Provider[]
  ): DynamicModule {
    return {
      module: FabricConnectorModule,
      providers: [
        FabricClient,
        FabricConnector,
        FabricCa,
        Mutex,
        ProcessService,
        FabricEventClient,
        ChannelConnectionFactory,
        ChannelConnectionPoolFactory,
        OrganizationConnectionFactory,
        OrganizationConnectionPoolFactory,
        WalletHandler,
        FileSystemWallet,
        ConnectionProfileReader,
        ChaincodeResponseHandler,
        GatewayConnectionPoolFactory,
        GatewayConnectionFactory,
        BlockReaderFactory,
        BlockReader,
        BlockEventService,
        BlockEventHandler,
        BlockParser,
        BlockProcessingScheduler,
        FabricGracefulShutdownService,
        BlockReaderFactory,
        {
          provide: FABRIC_CONNECTOR_CONFIGURATION,
          useValue: fabricConnectorConfiguration
        },
        {
          provide: EVENTS_CONFIGURATION,
          useValue: eventsConfiguration
        },
        ...hostProviders
      ],
      exports: [
        FabricConnector,
        ChaincodeResponseHandler,
        Mutex,
        ProcessService,
        BlockReaderFactory
      ]
    };
  }
}
