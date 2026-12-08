import postgres from "postgres";
import { postgresOptions } from "./postgres-options.mjs";
import { postgresQuery } from "./sql";
import type {
  Database,
  DatabaseResult,
  DatabaseStatement,
  DatabaseValue,
} from "./types";

export interface QueryResult {
  rows: Record<string, unknown>[];
  changes: number;
}
export interface QueryExecutor {
  query(sql: string, args: DatabaseValue[]): Promise<QueryResult>;
  transaction<T>(callback: (tx: QueryExecutor) => Promise<T>): Promise<T>;
}
export function databaseAdapter(executor: QueryExecutor): Database {
  class Statement implements DatabaseStatement {
    constructor(
      readonly sql: string,
      readonly args: DatabaseValue[] = [],
    ) {}
    bind(...args: DatabaseValue[]) {
      return new Statement(this.sql, args);
    }
    query() {
      const query = postgresQuery(this.sql);
      if (query.parameters !== this.args.length)
        throw new Error("SQL parameter count mismatch.");
      return { sql: query.sql, args: this.args };
    }
    async execute(connection: QueryExecutor): Promise<DatabaseResult> {
      const query = this.query();
      const result = await connection.query(query.sql, query.args);
      return {
        results: result.rows,
        success: true,
        meta: { changes: result.changes },
      };
    }
    async first<T = Record<string, unknown>>() {
      return ((await this.execute(executor)).results[0] ?? null) as T | null;
    }
    async all<T = Record<string, unknown>>() {
      return (await this.execute(executor)) as DatabaseResult<T>;
    }
    async run() {
      return this.execute(executor);
    }
  }
  return {
    prepare: (sql) => new Statement(sql),
    async batch(statements) {
      for (const statement of statements) {
        if (!(statement instanceof Statement))
          throw new Error("Cannot mix database connections in a batch.");
      }
      return executor.transaction(async (tx) => {
        const results = [];
        for (const statement of statements) {
          if (!(statement instanceof Statement))
            throw new Error("Cannot mix database connections in a batch.");
          results.push(await statement.execute(tx));
        }
        return results;
      });
    },
  };
}
export function connectPostgres(url: string) {
  const client = postgres(url, postgresOptions());
  function executor(
    sql: typeof client | postgres.TransactionSql,
  ): QueryExecutor {
    return {
      async query(query, args) {
        const rows = await sql.unsafe(query, args);
        return { rows: Array.from(rows), changes: rows.count ?? 0 };
      },
      async transaction(callback) {
        return client.begin(async (tx) => callback(executor(tx))) as Promise<
          Awaited<ReturnType<typeof callback>>
        >;
      },
    };
  }
  return {
    database: databaseAdapter(executor(client)),
    close: () => client.end({ timeout: 5 }),
  };
}
