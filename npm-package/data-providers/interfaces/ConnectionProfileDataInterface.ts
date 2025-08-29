import { ConnectionProfileInterface } from 'panopticon-fabric-connector';

export interface ConnectionProfileDataInterface extends ConnectionProfileInterface {
  identityProfilePath: string;
}
