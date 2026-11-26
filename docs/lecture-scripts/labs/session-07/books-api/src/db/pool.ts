import pg from "pg";

// One pool for the whole program. It opens connections when they are needed
// and reuses them, instead of one new connection per request.
export function createPool(): pg.Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error(
      "DATABASE_URL is not set. Copy it from Neon into .env (see .env.example).",
    );
    process.exit(1);
  }
  return new pg.Pool({ connectionString });
}

// Postgres error 23505: a UNIQUE constraint said no
export function isUniqueViolation(err: unknown): boolean {
  return err instanceof Error && "code" in err && err.code === "23505";
}
