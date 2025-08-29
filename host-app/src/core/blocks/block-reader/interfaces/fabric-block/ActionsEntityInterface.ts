import { ActionsPayloadInterface } from './ActionsPayloadInterface';
import { SignatureHeaderOrHeaderInterface } from './SignatureHeaderOrHeaderInterface';

export interface ActionsEntityInterface {
  header?: SignatureHeaderOrHeaderInterface;
  payload?: ActionsPayloadInterface;
}
