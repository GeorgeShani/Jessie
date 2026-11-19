import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

await pool.query(`
  DROP TABLE IF EXISTS accounts;
  CREATE TABLE accounts (id SERIAL PRIMARY KEY, owner TEXT, balance INTEGER CHECK (balance >= 0));
  INSERT INTO accounts (owner, balance) VALUES ('alice', 100), ('bob', 0);
`);

const balances = async () => (await pool.query("SELECT owner, balance FROM accounts ORDER BY id")).rows;

async function transfer(from: string, to: string, amount: number) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("UPDATE accounts SET balance = balance - $1 WHERE owner = $2", [amount, from]);
    console.log("  after the first UPDATE, inside the transaction:", (await client.query("SELECT owner, balance FROM accounts ORDER BY id")).rows);
    await client.query("UPDATE accounts SET balance = balance + $1 WHERE owner = $2", [amount, to]);
    await client.query("COMMIT");
    console.log("  committed");
  } catch (err) {
    await client.query("ROLLBACK");
    console.log("  rolled back:", (err as Error).message);
  } finally {
    client.release();
  }
}

console.log("start      ", await balances());
console.log("transfer 30"); await transfer("alice", "bob", 30);
console.log("now        ", await balances());
console.log("transfer 500 (alice only has 70)"); await transfer("alice", "bob", 500);
console.log("now        ", await balances());

await pool.end();
