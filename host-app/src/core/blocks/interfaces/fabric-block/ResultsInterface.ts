import { NamespaceReadWriteSetEntityInterface } from './NamespaceReadWriteSetEntityInterface';

export interface ResultsInterface {
  data_model: number;
  ns_rwset?: NamespaceReadWriteSetEntityInterface[] | null;
}
