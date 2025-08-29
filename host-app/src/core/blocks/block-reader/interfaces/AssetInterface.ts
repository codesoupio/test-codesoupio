import { DocTypeEnum } from '../enums/DocTypeEnum';

export interface AssetInterface {
  _id: string;
  id: string;
  blockHeight: number;
  isDelete: boolean;
  timestamp: string;
  bufferValue: any;
  creationTime?: string;
  docType?: DocTypeEnum;
  _rev?: string;
}
