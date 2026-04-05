const express         = require('express');
const cors            = require('cors');
const taskRoutes      = require('./routes/taskRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const goalRoutes      = require('./routes/pillarRoutes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

// ─── Core middleware ──────────────────────────────────────────────────────────
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json({ limit: '100kb' }));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({
    success: true,
    data: { status: 'ok', ts: new Date().toISOString() }
  })
);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/tasks',     taskRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/goals',     goalRoutes);

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ success: false, error: 'Route not found.' }));

// ─── Global error handler ─────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
