import mysql from 'mysql2/promise';
import path from 'path';
import dotenv from 'dotenv';

// Load server-only .env from project root (never from public/)
dotenv.config({ path: path.join(process.cwd(), '.env'), quiet: true });
dotenv.config({ quiet: true });

let pool = null;

/**
 * Resolve MySQL connection options from Hostinger's DATABASE_URL first,
 * falling back to individual MYSQL_* environment variables (local .env).
 */
export function getDbConfig() {
  const dbUrl = process.env.DATABASE_URL?.trim();
  if (dbUrl) {
    const parsed = new URL(dbUrl);
    const config = {
      host: parsed.hostname,
      port: parsed.port ? Number(parsed.port) : 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname ? decodeURIComponent(parsed.pathname.replace(/^\//, '')) : undefined,
      charset: parsed.searchParams.get('charset') || 'utf8mb4',
    };

    const sslParam = parsed.searchParams.get('ssl');
    if (sslParam) {
      try {
        const parsedSsl = JSON.parse(sslParam);
        if (parsedSsl && typeof parsedSsl === 'object') {
          config.ssl = parsedSsl;
        } else if (parsedSsl === true) {
          config.ssl = {};
        }
      } catch {
        if (sslParam === 'true' || sslParam === '1') {
          config.ssl = {};
        }
      }
    }

    return config;
  }

  return {
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT) || 3306,
    database: process.env.MYSQL_DATABASE || 'we_learn',
    user: process.env.MYSQL_USER ?? 'dbuser',
    password: process.env.MYSQL_PASSWORD ?? '',
    charset: 'utf8mb4',
  };
}

export function getDatabaseName() {
  try {
    return getDbConfig().database || 'we_learn';
  } catch {
    return process.env.MYSQL_DATABASE || 'we_learn';
  }
}

export async function createConnection() {
  if (!pool) {
    pool = mysql.createPool({
      ...getDbConfig(),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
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
