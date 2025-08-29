import { INestApplication } from '@nestjs/common';
import { MiddlewareService } from './MiddlewareService';

describe('A MiddlewareService', () => {
  const mockApp = {
    use: jest.fn(),
    setGlobalPrefix: jest.fn(),
    useGlobalPipes: jest.fn(),
    useGlobalFilters: jest.fn(),
    enableCors: jest.fn()
  } as any as INestApplication;

  const middlewareService = new MiddlewareService();

  it('should be able apply the required middleware to the NestJS server', () => {
    middlewareService.apply(mockApp);

    expect(mockApp.use).toHaveBeenCalled();
    expect(mockApp.setGlobalPrefix).toHaveBeenCalled();
    expect(mockApp.useGlobalFilters).toHaveBeenCalled();
    expect(mockApp.enableCors).toHaveBeenCalled();
  });
});
