import { createLogger, format, Logger, transports } from 'winston';

export class LoggerFactory {
  private static getLogger = (label: string) => {
    return createLogger({
      transports: [
        new transports.Console({
          level: process.env.LOG_LEVEL || 'info'
        })
      ],
      format: format.combine(
        format.colorize(),
        format.timestamp(),
        format.splat(),
        format.simple(),
        format.label({ label: label }),
        format.printf((info) => {
          const timeStamp = (info.timestamp as string).replace('T', ' ');

          return `[${label}] ${info.level}\t- ${timeStamp}\t\t${info.message as string}`;
        })
      ),
      exitOnError: false,
      silent: process.env.NODE_ENV === 'test'
    });
  };

  public static readonly fabric: Logger = LoggerFactory.getLogger('FABRIC');
  public static readonly server: Logger = LoggerFactory.getLogger('SERVER');
  public static readonly config: Logger = LoggerFactory.getLogger('CONFIG');
}
