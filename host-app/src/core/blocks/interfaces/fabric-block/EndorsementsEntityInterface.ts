import { CreatorOrEndorserInterface } from './CreatorOrEndorserInterface';
import { DataStructureInterface } from './DataStructureInterface';

export interface EndorsementsEntityInterface {
  endorser: CreatorOrEndorserInterface;
  signature: DataStructureInterface;
}
