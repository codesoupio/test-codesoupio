import { InternalServerError } from './base/InternalServerError';
import { ErrorMessageEnum } from './enums/ErrorMessageEnum';

export class ContractConnectionDoesNotExistError extends InternalServerError {
  public constructor(contract: string) {
    super();
    this.message = this.setError(ErrorMessageEnum.ContractConnectionDoesNotExist, contract);
  }
}
