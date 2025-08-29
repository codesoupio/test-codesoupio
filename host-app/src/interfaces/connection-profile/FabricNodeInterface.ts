export interface FabricNodeInterface {
  url: string;
  host: string;
  grpcOptions: { 'ssl-target-name-override': string };
  tlsCACerts: { pem: string };
}
