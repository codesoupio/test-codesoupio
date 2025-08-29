import { CertificateAuthorityInterface } from './CertificateAuthorityInterface';
import { ClientInterface } from './ClientInterface';
import { FabricNodeInterface } from './FabricNodeInterface';
import { IdentityProfileInterface } from './IdentityProfileInterface';
import { KeyValueInterface } from './KeyValueInterface';
import { OrganizationInterface } from './OrganizationInterface';

export interface ConnectionProfileInterface {
  name: string;
  description: string;
  version: string;
  client: ClientInterface;
  identity: IdentityProfileInterface;
  certificateAuthorities: KeyValueInterface<CertificateAuthorityInterface>;
  organizations: KeyValueInterface<OrganizationInterface>;
  peers: KeyValueInterface<FabricNodeInterface>;
}
