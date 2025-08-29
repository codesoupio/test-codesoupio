import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { ModulesEnum } from '../../../test/ModulesEnum';
import { TestSetup } from '../../../test/unit/Setup';

describe('A HealthCheckController endpoint', () => {
  const endpoint = '/healthChecks';
  let app: INestApplication;

  beforeAll(async () => {
    app = await new TestSetup().initialize(ModulesEnum.HealthChecksModule);
  });

  afterAll(async () => {
    await app.close();
  });

  /* eslint-disable  jest/expect-expect*/
  it('when testing the readiness of the microservice should return a 200', () => {
    return request(app.getHttpServer()).get(`${endpoint}/readiness`).expect(200);
  });

  it('when testing the liveness of the microservice should return a 200', () => {
    return request(app.getHttpServer()).get(`${endpoint}/liveness`).expect(200);
  });

  it('when testing the liveness of all connections should return a 200', () => {
    return request(app.getHttpServer()).get(`${endpoint}/liveness/all`).expect(200);
  });
});
