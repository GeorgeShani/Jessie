import pg from "pg";

// One pool for the whole program, not one connection per request.
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
