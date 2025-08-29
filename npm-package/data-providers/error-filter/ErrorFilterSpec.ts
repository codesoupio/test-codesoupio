import { ErrorFilter } from './ErrorFilter';

describe('An ErrorFilter', () => {
  const errorFilter = new ErrorFilter(true);
  const mockResponse = {
    status: () => {
      return {
        json: (response: any) => response
      };
    },
    req: {
      requestId: 'id'
    }
  };
  const mockHost: any = {
    switchToHttp: () => {
      return {
        getResponse: () => mockResponse
      };
    }
  };
  const mockError = {
    status: 500,
    response: {
      message: 'Response Error message'
    },
    message: 'Error message'
  };

  it('should return an Internal server error message if there is no status code', () => {
    const mockErrorWithoutStatusCode = {
      response: {
        message: 'Response Error message'
      },
      message: 'Error message'
    };
    const result = errorFilter.catch(mockErrorWithoutStatusCode, mockHost);

    expect(result.message).toEqual('Internal server error');
  });

  it('should return an Internal server error message for status code 500', () => {
    const result = errorFilter.catch(mockError, mockHost);

    expect(result.message).toEqual('Internal server error');
  });

  it('should return the message for a different status code', () => {
    const result = errorFilter.catch({ ...mockError, status: 404 }, mockHost);

    expect(result.message).toEqual(mockError.message);
  });

  it('should return a stringified message if the message is an object for a different status code', () => {
    const error = {
      status: 404,
      message: {
        id: 'message'
      }
    };
    const result = errorFilter.catch(error, mockHost);

    expect(result.message).toEqual(JSON.stringify(error.message));
  });
});
