import "dotenv/config";
import mysql from "mysql2/promise";

const host = process.env.MYSQL_HOST || process.env.DB_HOST;

export const databaseEnabled =
  process.env.DB_ENABLED === "true" &&
  Boolean(host) &&
  Boolean(process.env.DB_NAME || "retailfin_pro_db");

export const databaseConfig = {
  host: host || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || "retailfin_pro_db",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
};

export const pool = mysql.createPool({
  ...databaseConfig,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_LIMIT || 10),
  queueLimit: 0,
  enableKeepAlive: true,
});

export async function withDbTransaction(work) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function checkDatabaseConnection() {
  const [rows] = await pool.query("SELECT 1 AS ok");
  return rows[0]?.ok === 1;
}

export async function getDatabaseMode() {
  if (!databaseEnabled) return { mode: "in-memory", dbReady: false };
  try {
    return { mode: "mysql", dbReady: await checkDatabaseConnection() };
  } catch {
    return { mode: "mysql", dbReady: false };
  }
}
