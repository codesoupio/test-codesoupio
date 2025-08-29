import { InternalServerError } from './base/InternalServerError';
import { ErrorMessageEnum } from './enums/ErrorMessageEnum';

export class OrganizationConnectionDoesNotExistError extends InternalServerError {
  public constructor(userEnrollmentId: string) {
    super();
    this.message = this.setError(
      ErrorMessageEnum.OrganizationConnectionDoesNotExist,
      userEnrollmentId
    );
  }
}
