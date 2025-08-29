import { ResultsInterface } from './ResultsInterface';
import { EventsInterface } from './EventsInterface';
import { ResponseInterface } from './ResponseInterface';
import { ChaincodeIdInterface } from './ChaincodeIdInterface';

export interface ExtensionInterface {
  results: ResultsInterface;
  events: EventsInterface;
  response: ResponseInterface;
  chaincode_id: ChaincodeIdInterface;
}
