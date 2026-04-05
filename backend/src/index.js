require('dotenv').config();

const app  = require('./app');
const { pool } = require('./db/pool');

const PORT = parseInt(process.env.PORT, 10) || 3000;

const start = async () => {
  // Verify DB connectivity before accepting traffic
  try {
    await pool.query('SELECT 1');
    console.log('[DB] Connection pool ready.');
  } catch (err) {
    console.error('[DB] Failed to connect:', err.message);
    process.exit(1);
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });

  // ─── Graceful shutdown ─────────────────────────────────────────────────
  const shutdown = async (signal) => {
    console.log(`[SERVER] ${signal} received — shutting down gracefully.`);
    server.close(async () => {
      await pool.end();
      console.log('[DB] Pool closed. Goodbye.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
};

start();
