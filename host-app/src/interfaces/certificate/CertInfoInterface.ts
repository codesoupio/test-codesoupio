import { CertificateValidityInterface } from './CertificateValidityInterface';
import { CertificateIssuerInterface } from './CertificateIssuerInterface';

export interface CertInfoInterface {
  issuer: CertificateIssuerInterface;
  serial: string;
  country: string;
  state: string;
  locality: string;
  organization: string;
  organizationUnit: string;
  commonName: string;
  emailAddress: string;
  dc: string;
  validity: CertificateValidityInterface;
  signatureAlgorithm: string;
  publicKeySize: string;
  publicKeyAlgorithm: string;
}
