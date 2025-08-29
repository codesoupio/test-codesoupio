import { Controller, Get, HttpCode } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ErrorResponseDto } from '../../data-providers/error-filter/dto/ErrorResponseDto';
import { HealthChecksService } from './HealthChecksService';

@Controller('healthChecks')
@ApiTags('Health Checks')
export class HealthChecksController {
  public constructor(private readonly healthChecksService: HealthChecksService) {}

  @Get('/readiness')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Test server',
    description: 'Endpoint to verify that the server is running'
  })
  @ApiResponse({
    status: 200,
    description: `string with value: 'Ready'`
  })
  public ready(): Promise<string> {
    return Promise.resolve('Ready');
  }

  @Get('/liveness')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Verify gateway connection to chaincode',
    description: 'Endpoint to verify that the connection to the chaincode is alive'
  })
  @ApiResponse({
    status: 200,
    description: 'Chaincode response with connection status'
  })
  @ApiResponse({
    status: 404,
    description: 'Connection to peer failed',
    type: ErrorResponseDto
  })
  public alive(): Promise<string> {
    return this.healthChecksService.verifyFabricConnections();
  }

  @Get('/liveness/all')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Verify all gateway connections to chaincode',
    description: 'Endpoint to verify that the connections to the chaincode are alive'
  })
  @ApiResponse({
    status: 200,
    description: 'Chaincode response with connection status'
  })
  @ApiResponse({
    status: 404,
    description: 'Connection to peer failed',
    type: ErrorResponseDto
  })
  public verifyConnections(): Promise<string> {
    return this.healthChecksService.verifyFabricConnections();
  }
}
