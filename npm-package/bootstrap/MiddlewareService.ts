import { INestApplication, Injectable } from '@nestjs/common';
import * as bodyParser from 'body-parser';
import { ErrorFilter } from '../data-providers/error-filter/ErrorFilter';

@Injectable()
export class MiddlewareService {
  public apply(app: INestApplication): void {
    app.use(bodyParser.json());
    app.setGlobalPrefix('/api');
    app.useGlobalFilters(new ErrorFilter());
    app.enableCors();
  }
}
