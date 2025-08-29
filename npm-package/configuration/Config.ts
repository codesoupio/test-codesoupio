import { BlockType } from 'fabric-common';
import { FeatureToggleEnum } from '../data-providers/database-adapters/couchDB/enums/FeatureToggleEnum';
import { ChaincodeContractEnum } from '../data-providers/enums/ChaincodeContractEnum';
import { SettingEnum } from '../data-providers/enums/SettingEnum';
import * as process from 'node:process';
import * as dotenv from 'dotenv';
import { GrpcOptionsInterface } from 'panopticon-fabric-connector';

dotenv.config();

export class Config {
  public static readonly port: number = Number(process.env.port) || 5000;
  public static readonly walletPath: string = process.env.WALLET_PATH || '/usr/src/app/wallet';
  public static readonly serverName: string = process.env.SERVER_NAME || 'panopticon-replicator';
  public static readonly indexesDirectory: string =
    process.env.INDEXEX_DIRECTORY || '/usr/src/app/indexes/channel-database';
  public static readonly historyIndexesDirectory: string =
    process.env.HISTORY_INDEXEX_DIRECTORY || '/usr/src/app/indexes/channel-database-history';
  public static readonly connectionProfilesDirectory: string =
    process.env.CONNECTION_PROFILES_DIRECTORY || '/usr/src/app/connection-profiles';
  public static readonly connectionProfileFilePrefix: string =
    process.env.CONNECTION_PROFILE_FILE_PREFIX || 'connection-profile-';
  public static readonly endorsePeerRequestTimeout: number =
    Number(process.env.ENDORSE_PEER_REQUEST_TIMEOUT) || 300000;
  public static readonly commitPeerRequestTimeout: number =
    Number(process.env.COMMIT_PEER_REQUEST_TIMEOUT) || 300000;
  public static readonly queryPeerRequestTimeout: number =
    Number(process.env.QUERY_PEER_REQUEST_TIMEOUT) || 300000;
  public static readonly submitPeerRequestTimeout: number =
    Number(process.env.SUBMIT_PEER_REQUEST_TIMEOUT) || 300000;
  public static readonly baasAdminUserId: string = process.env.BAAS_ADMIN_USER_ID || 'baasAdmin';
  public static readonly baasAppUserEnrollmentId: string =
    process.env.BAAS_APP_USER_ENROLLMENT_ID || 'baasappuser';
  public static readonly baasAdminUserChannelName: string =
    process.env.BAAS_ADMIN_USER_CHANNEL_NAME || 'userschannel';
  public static readonly chaincodePingContract: string =
    process.env.CHAINCODE_PING_CONTRACT || 'UserContract';
  public static readonly chaincodePingFunction: string =
    process.env.CHAINCODE_PING_FUNCTION || 'ping';
  public static readonly defaultStartingBlockNumber: number =
    Number(process.env.DEFAULT_STARTING_BLOCK_NUMBER) || 1;
  public static readonly queryDatabaseHostPrefix: string =
    process.env.QUERY_DATABASE_HOST_PREFIX || 'couchdb';
  public static readonly queryDatabasePort: number =
    Number(process.env.QUERY_DATABASE_PORT) || 5984;
  public static readonly panopticonChaincodeName: string =
    process.env.PANOPTICON_CHAINCODE_NAME || 'panopticon-chaincode';
  public static readonly historyDatabaseSuffix: string =
    process.env.HISTORY_DATABASE_SUFFIX || 'history';
  public static readonly checkWriteLockIsReleasedIntervalInMilliseconds: number =
    Number(process.env.CHECK_WRITE_LOCK_IS_RELEASED_INTERVAL_IN_MILLISECONDS) || 20;
  public static readonly databaseName: string = process.env.DATABASE_NAME || 'test_db';
  public static readonly username: string = process.env.USERNAME || 'user';
  public static readonly password: string = process.env.PASSWORD || 'pass';
  public static readonly storage: string = process.env.STORAGE || ':memory:';
  public static readonly forceTablesInitialization: string =
    process.env.FORCE_CHECKPOINT_DATABASE_TABLE_SYNCHRONIZATION || FeatureToggleEnum.Disabled;
  public static readonly channelsToInitialize: string = process.env.CHANNELS_TO_INITIALIZE || '[]';
  public static readonly exitCode: number = Number(process.env.EXIT_CODE) || 1;
  public static readonly checkpointDocumentDatabaseName: string =
    process.env.CHECKPOINT_DOCKUMENT_DATABASE_NAME || 'block-processing';
  public static readonly blockEventType: BlockType =
    (process.env.BLOCK_EVENT_TYPE as BlockType) || 'full';
  public static readonly maxEventQueueSize: number =
    Number(process.env.MAX_EVENT_QUEUE_SIZE) || 100;
  public static readonly forceIndexesRecreation: string =
    process.env.FORCE_INDEXES_RECREATION || FeatureToggleEnum.Disabled;
  public static readonly couchDBUserNameKeyPrefix: string =
    process.env.COUCHDB_USERNAME_KEY_PREFIX || 'COUCHDB_USERNAME_';
  public static readonly couchDBPasswordKeyPrefix: string =
    process.env.COUCHDB_PASSWORD_KEY_PREFIX || 'COUCHDB_PASSWORD_';
  public static readonly channelsExclusionList: string =
    process.env.CHANNELS_EXCLUSION_LIST || '["userschannel"]';
  public static readonly contractsExclusionList: string =
    process.env.CONTRACTS_EXCLUSION_LIST ||
    `["${ChaincodeContractEnum.AccountContract}", "${ChaincodeContractEnum.SettingContract}", "${ChaincodeContractEnum.UserContract}"]`;
  public static readonly couchdbSystemDatabases: string =
    process.env.COUCHDB_SYSTEM_DATABASES || '["_users", "_replicator"]';
  public static readonly certificateExpirationWindowInMilliseconds: number =
    Number(process.env.CERTIFICATE_EXPIRATION_WINDOW_IN_MILLISECONDS) || 30 * 24 * 60 * 60 * 1000;
  public static readonly updateIdentities: string =
    process.env.UPDATE_IDENTITIES || SettingEnum.Disabled;
  public static readonly delayToExitJob: number = Number(process.env.DELAY_TO_EXIT_JOB) || 20000;
  public static peerConnectionCheckTimeOut: number = 4000;
  public static peerConnectionCheckInterval: number = 100;
  public static peerGrpcOptions: GrpcOptionsInterface = {
    'grpc.keepalive_time_ms': 60000,
    'grpc.keepalive_timeout_ms': 20000,
    'grpc.keepalive_permit_without_calls': 1,
    'grpc.initial_reconnect_backoff_ms': 500,
    'grpc.max_reconnect_backoff_ms': 30000
  };
}
