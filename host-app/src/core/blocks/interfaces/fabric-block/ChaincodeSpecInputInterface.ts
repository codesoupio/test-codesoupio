import { DecorationsInterface } from './DecorationsInterface';
import { DataStructureInterface } from './DataStructureInterface';

export interface ChaincodeSpecInputInterface {
  args?: DataStructureInterface[] | null;
  decorations: DecorationsInterface;
}
