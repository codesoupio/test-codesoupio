export interface AssetInterface {
  _id: string;
  id: string;
  blockHeight: number;
  isDelete: boolean;
  timestamp: string;
  bufferValue: any;
  creationTime?: string;
  docType?: any;
  _rev?: string;
}
