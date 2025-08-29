import { ReadWriteSetInterface } from './ReadWriteSetInterface';

export interface NamespaceReadWriteSetEntityInterface {
  namespace: string;
  rwset: ReadWriteSetInterface;
  collection_hashed_rwset?: null[] | null;
}
