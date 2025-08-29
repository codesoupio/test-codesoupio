import { InternalServerError } from './base/InternalServerError';
import { ErrorMessageEnum } from './enums/ErrorMessageEnum';

export class ChannelConnectionDoesNotExistError extends InternalServerError {
  public constructor(channel: string) {
    super();
    this.message = this.setError(ErrorMessageEnum.ChannelConnectionDoesNotExist, channel);
  }
}
