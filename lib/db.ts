import mysql, { type Pool } from "mysql2/promise";

let pool: Pool | undefined;

export function db() {
  if (!pool) {
    const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
    if (!DB_HOST || !DB_USER || !DB_NAME || DB_PASSWORD === undefined) {
      throw new Error("DB settings missing");
    }
    pool = mysql.createPool({
      host: DB_HOST,
      port: Number(DB_PORT || 8889),
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      dateStrings: true,
      charset: "utf8mb4",
      connectionLimit: 5,
    });
  }
  return pool;
}
