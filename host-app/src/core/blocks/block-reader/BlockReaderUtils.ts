import { Timestamp } from 'google-protobuf/google/protobuf/timestamp_pb';

export class BlockReaderUtils {
  public static assertDefined<T>(value: T | null | undefined, message: string): T {
    if (value === undefined) {
      throw new Error(message);
    }

    return value;
  }

  public static cache<T>(f: () => T): () => T {
    let value: T | undefined;
    return (): T => {
      if (value === undefined) {
        value = f();
      }
      return value;
    };
  }

  public static toJsDate(timestamp?: Timestamp | null): Date {
    if (!timestamp) return new Date(0);
    const secs = Number(timestamp.getSeconds?.() ?? 0);
    const nanos = Number(timestamp.getNanos?.() ?? 0);
    return new Date(secs * 1000 + Math.floor(nanos / 1e6));
  }

  public static tryJsonParse(string: string): Record<string, unknown> {
    try {
      return JSON.parse(string);
    } catch {
      return {};
    }
  }
}
