import { migrate } from "./migrate.js";
import { createPool } from "./pool.js";

// npm run db:migrate
const pool = createPool();
try {
  const ran = await migrate(pool);
  console.log(ran.length ? `applied: ${ran.join(", ")}` : "already up to date");
} finally {
  await pool.end();
}
