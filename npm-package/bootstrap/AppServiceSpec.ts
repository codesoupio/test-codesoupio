import { INestApplication } from '@nestjs/common';
import { AppService } from './AppService';
import { MiddlewareService } from './MiddlewareService';
import { CouchDBService } from '../data-providers/database-adapters/couchDB/CouchDBService';
import { FabricConnectorService } from '../data-providers/FabricConnectorService';
import { SwaggerService } from './SwaggerService';
import { Config } from '../configuration/Config';
import { SettingEnum } from '../data-providers/enums/SettingEnum';

describe('An AppServiceSpec', () => {
  const mockMiddlewareService = {
    apply: jest.fn()
  } as any as MiddlewareService;

  const mockCouchDBService = {
    initialize: jest.fn()
  } as any as CouchDBService;

  const mockFabricConnectorService = {
    initialize: jest.fn(),
    registerBlockEventListeners: jest.fn(),
    updateIdentities: jest.fn()
  } as any as FabricConnectorService;

  const mockSwaggerService = {
    createDocument: jest.fn()
  } as any as SwaggerService;

  const mockApp = {} as INestApplication;

  const appService = new AppService(
    mockMiddlewareService,
    mockFabricConnectorService,
    mockCouchDBService,
    mockSwaggerService
  );

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be able to configure the NestJS server to register to event listeners', async () => {
    await appService.configure(mockApp);

    expect(mockMiddlewareService.apply).toHaveBeenCalledWith(mockApp);
    expect(mockSwaggerService.createDocument).toHaveBeenCalledWith(mockApp);
    expect(mockFabricConnectorService.initialize).toHaveBeenCalled();
    expect(mockCouchDBService.initialize).toHaveBeenCalled();
    expect(mockFabricConnectorService.registerBlockEventListeners).toHaveBeenCalled();
  });

  it('should be able to configure the NestJS server to update identities', async () => {
    jest.replaceProperty(Config, 'updateIdentities', SettingEnum.Enabled);
    await appService.configure(mockApp);

    expect(mockMiddlewareService.apply).toHaveBeenCalledTimes(0);
    expect(mockSwaggerService.createDocument).toHaveBeenCalledTimes(0);
    expect(mockFabricConnectorService.initialize).toHaveBeenCalledTimes(0);
    expect(mockCouchDBService.initialize).toHaveBeenCalledTimes(0);
    expect(mockFabricConnectorService.registerBlockEventListeners).toHaveBeenCalledTimes(0);
    expect(mockFabricConnectorService.updateIdentities).toHaveBeenCalledTimes(1);
  });
});
