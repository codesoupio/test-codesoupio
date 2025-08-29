import { setTimeout } from 'node:timers/promises';

export class Timers {
  public static async sleep(milliseconds: number): Promise<void> {
    return setTimeout(milliseconds);
  }
}
