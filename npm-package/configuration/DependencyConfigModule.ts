import { Module, Provider } from '@nestjs/common';
import { DocumentBuilder } from '@nestjs/swagger';
import { AppService } from '../bootstrap/AppService';
import { MiddlewareService } from '../bootstrap/MiddlewareService';
import { HealthChecksProviderFactory } from '../entrypoints/health-checks/factories/HealthChecksProviderFactory';
import { CheckpointService } from '../data-providers/checkpoint/CheckpointService';
import { CheckpointDatabaseService } from '../data-providers/checkpoint/CheckpointDatabaseService';
import { CouchDBService } from '../data-providers/database-adapters/couchDB/CouchDBService';
import { NanoFactory } from '../data-providers/database-adapters/couchDB/NanoFactory';
import { BlockProcessingService } from '../data-providers/block-processing/BlockProcessingService';
import { AssetProcessorFactory } from '../data-providers/database-adapters/couchDB/processors/AssetProcessorFactory';
import { SwaggerService } from '../bootstrap/SwaggerService';
import { FabricConnectorConfigurationFactory } from './FabricConnectorConfigurationFactory';
import {
  BLOCK_PROCESSING_SERVICE,
  CHECKPOINT_SERVICE,
  FabricConnectorModule
} from 'panopticon-fabric-connector';
import { BlockProcessingServiceProviderFactory } from '../data-providers/block-processing/BlockProcessingServiceProviderFactory';
import { EventsConfigurationFactory } from './FabricEventConfigurationFactory';

const genericProviders: Provider[] = [
  AppService,
  DocumentBuilder,
  MiddlewareService,
  CheckpointService,
  CheckpointDatabaseService,
  CouchDBService,
  BlockProcessingService,
  NanoFactory,
  AssetProcessorFactory,
  SwaggerService,
  BlockProcessingServiceProviderFactory
];

const serverSpecificProviders: Provider[] = [
  HealthChecksProviderFactory.provideHealthChecks(),
  BlockProcessingServiceProviderFactory.provideProcessor()
];

const providers = [...genericProviders, ...serverSpecificProviders];
const fabricConnectorProviders = [
  { provide: BLOCK_PROCESSING_SERVICE, useClass: BlockProcessingService },
  { provide: CHECKPOINT_SERVICE, useClass: CheckpointService },
  AssetProcessorFactory,
  CheckpointDatabaseService,
  CouchDBService,
  NanoFactory
];

@Module({
  imports: [
    FabricConnectorModule.forRoot(
      FabricConnectorConfigurationFactory.create(),
      EventsConfigurationFactory.create(),
      fabricConnectorProviders
    )
  ],
  providers,
  exports: providers
})
export class DependencyConfigModule {}
