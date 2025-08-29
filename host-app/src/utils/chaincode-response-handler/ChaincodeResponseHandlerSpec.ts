import { ChaincodeRequestError } from './ChaincodeRequestError';
import { ChaincodeResponseHandler } from './ChaincodeResponseHandler';

describe('A ChaincodeResponseHandler', () => {
  let chaincodeResponseHandler;

  beforeEach(() => {
    chaincodeResponseHandler = new ChaincodeResponseHandler();
  });

  it('should get chaincode payload from response successfully', () => {
    const chaincodePayload = { payload: 'any' };
    const response = {
      status: 200,
      payload: { data: Buffer.from(JSON.stringify(chaincodePayload)) }
    };

    expect(chaincodeResponseHandler.getResponse(Buffer.from(JSON.stringify(response)))).toEqual(
      chaincodePayload
    );
  });

  it('should throw a ChaincodeRequestError when the asset already exists', () => {
    const errorResponse = { status: 400, message: 'Asset already exists' };
    const response = {
      status: 500,
      message: { type: 'Buffer', data: Buffer.from(JSON.stringify(errorResponse)) }
    };

    expect(() =>
      chaincodeResponseHandler.getResponse(Buffer.from(JSON.stringify(response)))
    ).toThrow(new ChaincodeRequestError(errorResponse.status, errorResponse.message));
  });
});
