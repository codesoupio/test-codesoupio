import { InternalServerError } from './base/InternalServerError';
import { ErrorMessageEnum } from './enums/ErrorMessageEnum';

export class ConnectionProfileNotFoundInPathError extends InternalServerError {
  public constructor(path: string) {
    super();
    this.message = this.setError(ErrorMessageEnum.ConnectionProfileInPathNotFound, path);
  }
}
