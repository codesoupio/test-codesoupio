import { ChaincodeSpecInputInterface } from './ChaincodeSpecInputInterface';
import { ChaincodeIdInterface } from './ChaincodeIdInterface';

export interface ChaincodeSpecInterface {
  type: number;
  typeString: string;
  input: ChaincodeSpecInputInterface;
  chaincode_id: ChaincodeIdInterface;
  timeout: number;
}
