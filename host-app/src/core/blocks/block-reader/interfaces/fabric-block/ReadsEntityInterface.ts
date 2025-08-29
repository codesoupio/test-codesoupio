import { VersionInterface } from './VersionInterface';

export interface ReadsEntityInterface {
  key: string;
  version?: VersionInterface | null;
}
