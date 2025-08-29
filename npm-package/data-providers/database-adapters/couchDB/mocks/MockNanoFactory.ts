export class MockNanoFactory {
  public constructor(private readonly mockNano: any) {}

  public create(channels: string[]): any {
    const channelNanoFactories = new Map();
    for (const channel of channels) {
      channelNanoFactories.set(channel, this.mockNano);
    }

    return channelNanoFactories;
  }
}
