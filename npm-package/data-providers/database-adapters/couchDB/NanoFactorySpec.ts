import 'reflect-metadata';
import { NanoFactory } from './NanoFactory';
import { Config } from '../../../configuration/Config';
import * as Nano from 'nano';
import * as process from 'node:process';

describe('An Asset Processor Factory', () => {
  const nanoFactory = new NanoFactory();

  it('should return the upsert processor when the action is not delete', () => {
    const channel1 = 'channel1';
    const channel2 = 'channel2';
    const channels = [channel1, channel2];
    const firstUsername = 'firstUsername';
    const firstPassword = 'firstPassword';
    const secondUsername = 'secondUsername';
    const secondPassword = 'secondPassword';
    process.env.COUCHDB_USERNAME_CHANNEL1 = firstUsername;
    process.env.COUCHDB_PASSWORD_CHANNEL1 = firstPassword;
    process.env.COUCHDB_USERNAME_CHANNEL2 = secondUsername;
    process.env.COUCHDB_PASSWORD_CHANNEL2 = secondPassword;

    const firstNanoFactoryValue = Nano({
      url: `http://${firstUsername}:${firstPassword}@${Config.queryDatabaseHostPrefix}-${channel1}:${Config.queryDatabasePort}`
    });
    const secondNanoFactoryValue = Nano({
      url: `http://${secondUsername}:${secondPassword}@${Config.queryDatabaseHostPrefix}-${channel2}:${Config.queryDatabasePort}`
    });

    const nanoFactories = nanoFactory.create(channels);

    expect(JSON.stringify(nanoFactories.get(channel1))).toEqual(
      JSON.stringify(firstNanoFactoryValue)
    );
    expect(JSON.stringify(nanoFactories.get(channel2))).toEqual(
      JSON.stringify(secondNanoFactoryValue)
    );
  });
});
