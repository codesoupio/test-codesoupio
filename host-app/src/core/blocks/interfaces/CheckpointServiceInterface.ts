export interface CheckpointServiceInterface {
  getCurrentPositions(): Promise<Map<string, number>>;

  storeCurrentPosition(blockHeight: number, channelName: string): Promise<void>;
}
