export class AssetNotFoundError extends Error {
  public constructor(
    id: string,
    private readonly status: number = 404
  ) {
    super();
    this.message = `Panopticon asset with id: ${id} not found`;
  }
}
