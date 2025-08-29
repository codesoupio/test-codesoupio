export class MockNano {
  private databaseNames: string[] = [];

  public setDatabaseName(databaseName: string): void {
    this.databaseNames = [databaseName];
  }

  public db: object = {
    list: jest.fn(() => this.databaseNames),
    destroy: jest.fn(() => {}),
    create: jest.fn(() => {})
  };

  public use: object = jest.fn(() => {
    return {
      find: this.find,
      insert: this.insert
    };
  });

  private readonly find: object = jest.fn(() => {
    return { docs: [] };
  });

  private readonly insert: object = jest.fn(() => {});
}
