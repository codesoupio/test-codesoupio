import * as Nano from 'nano';

export class Checkpoint implements Nano.MaybeDocument {
  public _id!: string;
  public _rev!: string;

  public constructor(
    public position: number[],
    public channelName: string
  ) {}
}
