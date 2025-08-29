import { Identity } from 'fabric-network';
import { CredentialsInterface } from './CredentialsInterface';

export interface EnrollmentInterface extends Identity {
  credentials: CredentialsInterface;
}
