import { EventsPayloadInterface } from './EventsPayloadInterface';

export interface EventsInterface {
  chaincode_id: string;
  tx_id: string;
  event_name: string;
  payload: EventsPayloadInterface;
}
