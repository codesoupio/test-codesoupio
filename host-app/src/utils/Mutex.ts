import { Inject, Injectable } from '@nestjs/common';
import { EventsConfigurationInterface } from '../core/blocks/interfaces/EventsConfigurationInterface';
import { Timers } from '../core/blocks/Timers';
import { EVENTS_CONFIGURATION } from '../core/constants/Tokens';

@Injectable()
export class Mutex {
  private writeLock = false;

  public constructor(
    @Inject(EVENTS_CONFIGURATION) private readonly config: EventsConfigurationInterface
  ) {}

  public async lockWriteLock(): Promise<void> {
    while (this.writeLock) {
      await Timers.sleep(this.config.writeLockIntervalInMilliseconds);
    }

    this.writeLock = true;
  }

  public releaseWriteLock(): void {
    this.writeLock = false;
  }
}
