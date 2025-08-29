import { ChaincodeProposalPayloadInterface } from './ChaincodeProposalPayloadInterface';
import { ActionInterface } from './ActionInterface';

export interface ActionsPayloadInterface {
  chaincode_proposal_payload: ChaincodeProposalPayloadInterface;
  action: ActionInterface;
}
