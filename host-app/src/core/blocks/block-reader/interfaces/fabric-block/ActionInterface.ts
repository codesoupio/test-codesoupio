import { ProposalResponsePayloadInterface } from './ProposalResponsePayloadInterface';
import { EndorsementsEntityInterface } from './EndorsementsEntityInterface';

export interface ActionInterface {
  proposal_response_payload: ProposalResponsePayloadInterface;
  endorsements?: EndorsementsEntityInterface[] | null;
}
