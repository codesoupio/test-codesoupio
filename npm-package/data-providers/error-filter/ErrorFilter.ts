import { ExceptionFilter, Catch, ArgumentsHost } from '@nestjs/common';
import { Log } from '../logger/Log';

@Catch()
export class ErrorFilter implements ExceptionFilter {
  public constructor(private readonly isSilent: boolean = false) {}

  public catch(error: any, host: ArgumentsHost): any {
    const httpResponse = host.switchToHttp().getResponse();

    if (!error.status) {
      error.status = 500;
    }

    if (!this.isSilent) {
      Log.server.error(this.getErrorMessage(error));
      Log.server.error(error.stack);
    }

    return httpResponse.status(error.status).json({
      statusCode: error.status,
      requestId: httpResponse.req.requestId,
      message: this.getErrorMessage(error),
      timestamp: new Date().toISOString()
    });
  }

  private getErrorMessage(error: any): string {
    if (error.status === 500) {
      return 'Internal server error';
    } else if (typeof error.message === 'object') {
      return JSON.stringify(error.message);
    } else if (error.status === 400) {
      return error.response.message;
    }

    return error.message;
  }
}
