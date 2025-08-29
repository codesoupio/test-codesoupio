export class BaseError extends Error {
  protected setError(errorMessage: string, ...values: string[]): string {
    /* eslint-disable-next-line sonar/for-in */
    for (const index in values) {
      errorMessage = errorMessage.replace(`{${index}}`, values[index]);
    }

    return errorMessage;
  }
}
