import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({
    example: 404,
    description: 'Status code of the error'
  })
  public statusCode: number;

  @ApiProperty({
    example: 'Something went wrong...',
    description: 'The error message'
  })
  public message: string;

  @ApiProperty({
    example: '2000-01-30T12:00:00.000Z',
    description: 'Datetime in the ISO 8601 format',
    format: 'YYYY-MM-DDTHH:mm:ss.sssZ'
  })
  public timestamp: string;

  @ApiProperty({
    example: '/api/assets',
    description: 'The partial url of the called endpoint'
  })
  public path: string;
}
