import { Checkpoint } from './Checkpoint';

export class DuplicateCheckPointEntriesError extends Error {
  private readonly status: number = 500;

  public constructor(checkpoints: Checkpoint[]) {
    super();
    this.message = `Error storing checkpoints, duplicate checkpoint entries: '${checkpoints}'`;
  }
}
