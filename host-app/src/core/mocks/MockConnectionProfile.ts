import { ConnectionProfileInterface } from '../../interfaces/connection-profile/ConnectionProfileInterface';

export const mockConnectionProfile: ConnectionProfileInterface = {
  name: 'baasmspprofile',
  description: 'Network on IBP v2',
  version: '1.0',
  client: {
    organization: 'MockOrganization',
    channels: [
      {
        id: 'mockChannel1',
        contracts: ['AccountContract', 'TransactionAssetContract']
      },
      {
        id: 'mockChannel2',
        contracts: ['UserContract']
      }
    ]
  },
  organizations: {
    MockOrganization: {
      mspid: 'MockOrganizationMSP',
      certificateAuthorities: ['mockCa'],
      peers: ['mockPeer']
    }
  },
  peers: {
    mockPeer: {
      url: 'grpcs://mockPeer:7051',
      host: 'mockPeer:7051',
      grpcOptions: { 'ssl-target-name-override': 'mockPeer' },
      tlsCACerts: { pem: '---BEGIN CERTIFICATE-----abc' }
    }
  },
  certificateAuthorities: {
    mockCa: {
      url: 'http://mockCa:7054',
      caName: 'mockCa',
      tlsCACerts: { pem: ['---BEGIN CERTIFICATE-----abc'] }
    }
  },
  identity: {
    userEnrollmentId: 'admin',
    userEnrollmentSecret: 'adminpw'
  }
};
