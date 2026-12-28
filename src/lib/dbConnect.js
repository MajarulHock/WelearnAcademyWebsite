import mysql from 'mysql2/promise';
import path from 'path';
import dotenv from 'dotenv';

// Load server-only .env from project root (never from public/)
dotenv.config({ path: path.join(process.cwd(), '.env'), quiet: true });
dotenv.config({ quiet: true });

let pool = null;

export async function createConnection() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST || 'localhost',
      port: Number(process.env.MYSQL_PORT) || 3306,
      database: process.env.MYSQL_DATABASE || 'we_learn',
      user: process.env.MYSQL_USER ?? 'dbuser',
      password: process.env.MYSQL_PASSWORD ?? '',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }
  return pool;
}

/**
 * Reset the MySQL pool so updated runtime credentials take effect immediately.
 */
export async function resetConnectionPool() {
  if (pool) {
    const oldPool = pool;
    pool = null;
    try {
      await oldPool.end();
    } catch (e) {
      /* ignore close errors */
    }
  }
}

/**
 * Test a candidate MySQL configuration without modifying the active pool.
 */
export async function testConnectionConfig({ host, port, user, password, database }) {
  const conn = await mysql.createConnection({
    host: host || 'localhost',
    port: Number(port) || 3306,
    user: user ?? 'root',
    password: password ?? '',
    database: database || undefined,
    connectTimeout: 6000,
  });
  try {
    const [tables] = await conn.query('SHOW TABLES');
    const [[versionRow]] = await conn.query('SELECT VERSION() as version');
    return {
      ok: true,
      tableCount: tables.length,
      version: versionRow?.version || 'MySQL',
    };
  } finally {
    await conn.end();
  }
}
