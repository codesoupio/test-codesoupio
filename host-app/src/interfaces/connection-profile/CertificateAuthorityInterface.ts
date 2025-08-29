export interface CertificateAuthorityInterface {
  caName: string;
  url: string;
  tlsCACerts: { pem: [string] };
}
