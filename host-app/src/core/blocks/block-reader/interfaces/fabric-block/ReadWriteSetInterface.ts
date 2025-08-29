import { ReadsEntityInterface } from './ReadsEntityInterface';
import { WriteSetsEntityInterface } from './WriteSetsEntityInterface';

export interface ReadWriteSetInterface {
  reads?: ReadsEntityInterface[] | null;
  range_queries_info?: null[] | null;
  writes?: (WriteSetsEntityInterface | null)[] | null;
  metadata_writes?: null[] | null;
}
