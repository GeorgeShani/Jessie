import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
await db.exec(`
  CREATE TABLE accounts (id SERIAL PRIMARY KEY, owner TEXT, balance INTEGER CHECK (balance >= 0));
  INSERT INTO accounts (owner, balance) VALUES ('alice', 100), ('bob', 0);
`);

const balances = async () => (await db.query("SELECT owner, balance FROM accounts ORDER BY id")).rows;

async function transfer(from: string, to: string, amount: number) {
  try {
    await db.transaction(async (tx) => {
      await tx.query("UPDATE accounts SET balance = balance - $1 WHERE owner = $2", [amount, from]);
      console.log("  after the first UPDATE, inside the transaction:", (await tx.query("SELECT owner, balance FROM accounts ORDER BY id")).rows);
      await tx.query("UPDATE accounts SET balance = balance + $1 WHERE owner = $2", [amount, to]);
    });
    console.log("  committed");
  } catch (err) {
    console.log("  rolled back:", (err as Error).message);
  }
}

console.log("start      ", await balances());
console.log("transfer 30"); await transfer("alice", "bob", 30);
console.log("now        ", await balances());
console.log("transfer 500 (alice only has 70)"); await transfer("alice", "bob", 500);
console.log("now        ", await balances());
