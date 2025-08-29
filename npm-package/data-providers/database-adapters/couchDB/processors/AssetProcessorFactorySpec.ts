import 'reflect-metadata';
import { AssetProcessorFactory } from './AssetProcessorFactory';
import { UpsertAssetProcessor } from './upsert/UpsertAssetProcessor';
import { DeleteAssetProcessor } from './delete/DeleteAssetProcessor';
import { createMock } from '@golevelup/ts-jest';
import { CouchDBService } from '../CouchDBService';
import { Mutex } from '../../../checkpoint/Mutex';
import { AssetInterface } from '../../../../core/blocks/block-reader/interfaces/AssetInterface';

describe('An Asset Processor Factory', () => {
  const mockCouchDBService = createMock<CouchDBService>();
  const mockMutex = createMock<Mutex>();
  const assetProcessorFactory = new AssetProcessorFactory(mockCouchDBService, mockMutex);

  it('should return the upsert processor when the action is not delete', () => {
    const isDelete = false;

    const assetProcessor = assetProcessorFactory.create({ isDelete: isDelete } as AssetInterface);

    expect(assetProcessor).toBeInstanceOf(UpsertAssetProcessor);
  });

  it('should return the delete processor when the action is delete', () => {
    const isDelete = true;

    const assetProcessor = assetProcessorFactory.create({ isDelete: isDelete } as AssetInterface);

    expect(assetProcessor).toBeInstanceOf(DeleteAssetProcessor);
  });
});
