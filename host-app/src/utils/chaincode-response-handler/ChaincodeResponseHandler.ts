import { Injectable } from '@nestjs/common';
import { ChaincodeRequestError } from './ChaincodeRequestError';

@Injectable()
export class ChaincodeResponseHandler {
  public getResponse(response: any): any {
    const chaincodeResponseInJson = JSON.parse(response.toString('utf-8'));
    this.throwErrorIfTheChaincodeFunctionHasFailed(chaincodeResponseInJson);

    const chaincodeResponseDataBuffer = Buffer.from(chaincodeResponseInJson.payload.data);
    return JSON.parse(chaincodeResponseDataBuffer.toString('utf-8'));
  }

  private throwErrorIfTheChaincodeFunctionHasFailed(chaincodeResponse: any) {
    if (chaincodeResponse.status === 500) {
      const originalBuffer = Buffer.from(chaincodeResponse.message.data);
      const errorResponse = JSON.parse(originalBuffer.toString('utf-8'));

      throw new ChaincodeRequestError(errorResponse.status, errorResponse.message);
    }
  }
}
