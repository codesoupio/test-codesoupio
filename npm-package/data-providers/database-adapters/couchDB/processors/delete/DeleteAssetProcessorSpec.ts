import { DeleteAssetProcessor } from './DeleteAssetProcessor';
import { NonExistentAssetError } from '../errors/NonExistentAssetError';
import { UpsertAssetProcessor } from '../upsert/UpsertAssetProcessor';
import { DocTypeEnum } from '../../../../../core/blocks/block-reader/enums/DocTypeEnum';
import { createMock } from '@golevelup/ts-jest';
import { Mutex } from '../../../../checkpoint/Mutex';
import { FabricConnector } from 'panopticon-fabric-connector';
import { MockCouchDBService } from '../../mocks/MockCouchDBService';
import { NanoFactory } from '../../NanoFactory';
import { ErrorCodeEnum } from '../../../../enums/ErrorCodeEnum';
import { ErrorMessageEnum } from '../../enums/ErrorMessageEnum';

describe('A Delete Asset Processor', () => {
  const mockAssetId = 'mockAssetId';
  const mockProperty = { docType: DocTypeEnum.Account };
  const mockBlockHeight = 1;
  const channel = 'channel';
  let upsertAssetProcessor: UpsertAssetProcessor;
  let deleteAssetProcessor: DeleteAssetProcessor;

  const mockMutex = createMock<Mutex>();
  const mockNanoFactory = createMock<NanoFactory>();
  const mockFabricConnector = createMock<FabricConnector>();
  const mockCouchDBService = new MockCouchDBService(mockNanoFactory, mockFabricConnector);

  beforeEach(() => {
    jest.clearAllMocks();

    upsertAssetProcessor = new UpsertAssetProcessor(mockCouchDBService, mockMutex);
    deleteAssetProcessor = new DeleteAssetProcessor(mockCouchDBService, mockMutex);
  });

  it('should be able to delete an existing asset', async () => {
    await upsertAssetProcessor.process(
      {
        id: mockAssetId,
        mockProperty
      },
      channel
    );
    await deleteAssetProcessor.process(
      {
        _id: mockAssetId,
        blockHeight: mockBlockHeight,
        mockProperty
      },
      channel
    );
    const savedAsset = await mockCouchDBService.get(mockAssetId);

    expect(savedAsset).toBeUndefined();
  });

  it('should call the write history function if the asset has been deleted', async () => {
    const mockCouchdbServiceForDeletedAsset = createMock<MockCouchDBService>({
      get: () =>
        Promise.reject({ statusCode: ErrorCodeEnum.NotFound, reason: ErrorMessageEnum.deleted })
    });

    const deleteAssetProcessorForDeletedAsset = new DeleteAssetProcessor(
      mockCouchdbServiceForDeletedAsset,
      mockMutex
    );

    await deleteAssetProcessorForDeletedAsset.process(
      {
        _id: mockAssetId,
        blockHeight: mockBlockHeight,
        mockProperty
      },
      channel
    );

    expect(mockCouchdbServiceForDeletedAsset.writeHistoryToCouchDB).toHaveBeenCalled();
  });

  it('should throw an error if the asset does not exist', async () => {
    await expect(
      deleteAssetProcessor.process(
        {
          _id: mockAssetId,
          blockHeight: mockBlockHeight + 1,
          mockProperty
        },
        channel
      )
    ).rejects.toThrow(new NonExistentAssetError(mockAssetId));
  });
});
