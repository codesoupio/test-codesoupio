import { UpsertAssetProcessor } from './UpsertAssetProcessor';
import { createMock } from '@golevelup/ts-jest';
import { Mutex } from '../../../../checkpoint/Mutex';
import { DocTypeEnum } from '../../../../../core/blocks/block-reader/enums/DocTypeEnum';
import { MockCouchDBService } from '../../mocks/MockCouchDBService';
import { FabricConnector } from 'panopticon-fabric-connector';
import { NanoFactory } from '../../NanoFactory';

describe('An Upsert Asset Processor', () => {
  const mockAssetId = 'mockAssetId';
  const mockProperty = { docType: DocTypeEnum.Account };
  const mockBlockHeight = 3;
  const channel = 'channel';
  const inputData = {
    _id: mockAssetId,
    id: mockAssetId,
    blockHeight: mockBlockHeight,
    mockProperty
  };
  const mockMutex = createMock<Mutex>();

  const mockNanoFactory = createMock<NanoFactory>();
  const mockFabricConnector = createMock<FabricConnector>();
  const mockCouchDBService = new MockCouchDBService(mockNanoFactory, mockFabricConnector);

  let upsertAssetProcessor: UpsertAssetProcessor;

  beforeEach(async () => {
    jest.clearAllMocks();
    upsertAssetProcessor = new UpsertAssetProcessor(mockCouchDBService, mockMutex);

    await upsertAssetProcessor.process(inputData, channel);
  });

  it('should be able to update an existing asset', async () => {
    const updatedMockProperty = { docType: DocTypeEnum.Setting };
    const validUpdateData = {
      ...inputData,
      blockHeight: mockBlockHeight + 1,
      mockProperty: updatedMockProperty
    };
    const writeToCouchDBSpy = jest.spyOn(MockCouchDBService.prototype, 'writeToCouchDB');

    await upsertAssetProcessor.process(validUpdateData, channel);
    const savedAsset = await mockCouchDBService.get(mockAssetId);

    expect(savedAsset.mockProperty.docType).toEqual(updatedMockProperty.docType);
    expect(writeToCouchDBSpy).toHaveBeenCalled();
  });

  it('should create the asset if it does not exist', async () => {
    const updatedMockProperty = 'updatedMockProperty';
    const newMockAssetId = '4321';

    await upsertAssetProcessor.process(
      {
        id: newMockAssetId,
        blockHeight: mockBlockHeight,
        mockProperty: updatedMockProperty
      },
      channel
    );
    const savedAsset = await mockCouchDBService.get(newMockAssetId);

    expect(savedAsset.mockProperty).toEqual(updatedMockProperty);
  });

  it('should not call the write state asset function if the existing asset has equal or larger blockHeight than the input', async () => {
    const updatedMockProperty = 'updatedMockProperty';
    const invalidUpdateData = {
      ...inputData,
      blockHeight: mockBlockHeight - 1,
      mockProperty: updatedMockProperty
    };
    const writeHistoryToCouchDBSpy = jest.spyOn(
      MockCouchDBService.prototype,
      'writeHistoryToCouchDB'
    );

    const writeToCouchDBSpy = jest.spyOn(MockCouchDBService.prototype, 'writeToCouchDB');
    await upsertAssetProcessor.process(invalidUpdateData, channel);

    expect(writeHistoryToCouchDBSpy).toHaveBeenCalled();
    expect(writeToCouchDBSpy).toHaveBeenCalledTimes(0);
  });
});
