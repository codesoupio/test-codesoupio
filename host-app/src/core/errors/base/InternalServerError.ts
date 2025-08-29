import { ErrorCodeEnum } from '../enums/ErrorCodeEnum';
import { BaseError } from './BaseError';

export class InternalServerError extends BaseError {
  public readonly status: number = ErrorCodeEnum.InternalServerError;
}
