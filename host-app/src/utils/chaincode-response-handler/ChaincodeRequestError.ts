export class ChaincodeRequestError extends Error {
  public constructor(
    public status: number,
    message: string
  ) {
    super();
    this.message = message;
  }
}
