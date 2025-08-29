import { WriteSetsEntityInterface } from './WriteSetsEntityInterface';

export interface WriteSetValuesWithTimestampInterface {
  timestamp: Date;
  writeValue: WriteSetsEntityInterface;
}
