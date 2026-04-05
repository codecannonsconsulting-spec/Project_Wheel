const { Pool } = require('pg');

const pool = new Pool({
  host:               process.env.DB_HOST,
  port:               parseInt(process.env.DB_PORT, 10),
  database:           process.env.DB_NAME,
  user:               process.env.DB_USER,
  password:           process.env.DB_PASSWORD,
  max:                parseInt(process.env.DB_POOL_MAX, 10)              || 20,
  idleTimeoutMillis:  parseInt(process.env.DB_POOL_IDLE_TIMEOUT, 10)    || 30000,
  connectionTimeoutMillis: parseInt(process.env.DB_POOL_CONNECTION_TIMEOUT, 10) || 2000,
});

pool.on('error', (err) => {
  console.error('[DB] Unexpected pool error:', err.message);
});

/**
 * Execute a single parameterised query.
 * @param {string} text   SQL string with $1, $2 … placeholders
 * @param {Array}  params Parameter values
 * @returns {Promise<import('pg').QueryResult>}
 */
const query = (text, params) => pool.query(text, params);

/**
 * Acquire a client for multi-statement transactions.
 * Caller MUST call client.release() when done.
 */
const getClient = () => pool.connect();

module.exports = { query, getClient, pool };
