import { ErrorCodeEnum } from '../../../../enums/ErrorCodeEnum';

export class NonExistentAssetError extends Error {
  private readonly status: number = ErrorCodeEnum.InternalServerError;

  public constructor(assetId: string) {
    super();
    this.message = `Cannot process asset with id: '${assetId}' because it does not exist in the database.`;
  }
}
