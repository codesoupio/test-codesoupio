import * as Nano from 'nano';
import { Injectable } from '@nestjs/common';
import { Config } from '../../../configuration/Config';

@Injectable()
export class NanoFactory {
  public create(channels: string[]): Map<string, Nano.ServerScope> {
    const channelNanoFactories = new Map();
    for (const channel of channels) {
      console.log('channel', channels);

      if (channel === 'baasnxchangechannel') {
        const username = 'admin_nxchange';
        const password = 'adminpw_nxchange';

        channelNanoFactories.set(
          channel,
          Nano({
            url: `http://${username}:${password}@localhost:${Config.queryDatabasePort}`
          })
        );
      }

      if (channel === 'baasbuxchannel') {
        const username = 'admin_bux';
        const password = 'adminpw_bux';

        channelNanoFactories.set(
          channel,
          Nano({
            url: `http://${username}:${password}@localhost:5983`
          })
        );
      }
    }

    return channelNanoFactories;
  }
}
