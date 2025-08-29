import { INestApplication, Injectable } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Config } from '../configuration/Config';

@Injectable()
export class SwaggerService {
  public constructor(private readonly documentBuilder: DocumentBuilder) {}

  public createDocument(app: INestApplication): void {
    this.configureSwagger();
    const openApiObject = SwaggerModule.createDocument(app, this.documentBuilder.build());
    const swaggerPath = '/swagger';

    SwaggerModule.setup(swaggerPath, app, openApiObject);
  }

  private configureSwagger(): void {
    const swaggerVersion = '0.1';

    this.documentBuilder.setTitle(Config.serverName).setVersion(swaggerVersion);
  }
}
