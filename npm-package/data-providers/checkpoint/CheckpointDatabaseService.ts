import { Checkpoint } from './Checkpoint';
import { CouchDBService } from '../database-adapters/couchDB/CouchDBService';
import { DocumentInsertResponse } from 'nano';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CheckpointDatabaseService {
  public constructor(private readonly couchDBService: CouchDBService) {}

  public async upsert(newCheckpoint: Checkpoint): Promise<DocumentInsertResponse> {
    return this.couchDBService.insertOrUpdateCheckpoint(newCheckpoint);
  }

  public async getCheckPointsByChannelName(channelName: string): Promise<Checkpoint[]> {
    return this.couchDBService.findCheckPointsByChannelName(channelName);
  }

  public async getAllCheckPoints(): Promise<Checkpoint[]> {
    return this.couchDBService.findAllCheckpoints();
  }
}
