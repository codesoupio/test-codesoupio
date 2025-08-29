import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SwaggerService } from './SwaggerService';

describe('A SwaggerService', () => {
  const mockDocumentBuilder = {
    build: jest.fn(() => mockDocumentBuilder),
    setTitle: jest.fn(() => mockDocumentBuilder),
    setVersion: jest.fn(() => mockDocumentBuilder),
    addBearerAuth: jest.fn(() => mockDocumentBuilder)
  } as any as DocumentBuilder;
  SwaggerModule.setup = jest.fn();
  SwaggerModule.createDocument = jest.fn();
  const mockApp = {} as any as INestApplication;
  const swaggerService = new SwaggerService(mockDocumentBuilder);

  it('should be able to setup a Swagger document', () => {
    swaggerService.createDocument(mockApp);

    expect(SwaggerModule.setup).toHaveBeenCalled();
    expect(SwaggerModule.createDocument).toHaveBeenCalled();
    expect(mockDocumentBuilder.setTitle).toHaveBeenCalled();
    expect(mockDocumentBuilder.setVersion).toHaveBeenCalled();
    expect(mockDocumentBuilder.build).toHaveBeenCalled();
  });
});
