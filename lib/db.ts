import postgres from "postgres";

// postgres.js returns bigint columns as strings. We turn them into normal numbers.
const bigintAsNumber = {
  to: 20,
  from: [20],
  parse: (value: string) => Number(value),
  serialize: (value: number) => String(value),
};

// In development Next reloads files often. We keep one connection in a global variable
// so we do not open a new one every time.
const globalForSql = globalThis as unknown as { sql?: ReturnType<typeof postgres> };

export const sql =
  globalForSql.sql ??
  postgres(process.env.DATABASE_URL!, {
    prepare: false, // needed for the Supabase pooler
    types: { bigint: bigintAsNumber },
  });

if (process.env.NODE_ENV !== "production") globalForSql.sql = sql;
