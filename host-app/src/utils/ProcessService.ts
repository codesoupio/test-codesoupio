import { Injectable } from '@nestjs/common';

@Injectable()
export class ProcessService {
  public exit(code: number): void {
    process.exit(code);
  }
}
