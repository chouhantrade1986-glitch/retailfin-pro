import "dotenv/config";
import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const host = process.env.MYSQL_HOST || process.env.DB_HOST;
const database = process.env.DB_NAME || "retailfin_pro_db";
const user = process.env.DB_USER || "root";
const password = process.env.DB_PASSWORD || "";
const port = Number(process.env.DB_PORT || 3306);

if (!host) {
  throw new Error("MYSQL_HOST (or DB_HOST) is required for db:init.");
}

async function main() {
const connection = await mysql.createConnection({
  host,
  port,
  user,
  password,
  multipleStatements: true,
});

try {
  const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database.replace(/[`]/g, "")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await connection.changeUser({ database });
  await connection.query(schema);
  console.log(`Schema initialized successfully for ${database}.`);
} finally {
  await connection.end();
}
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
