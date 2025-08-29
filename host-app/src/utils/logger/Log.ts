import { Logger } from 'winston';
import { LoggerFactory } from './LoggerFactory';

export class Log {
  public static readonly fabric: Logger = LoggerFactory.fabric;
  public static readonly server: Logger = LoggerFactory.server;
  public static readonly config: Logger = LoggerFactory.config;
}
