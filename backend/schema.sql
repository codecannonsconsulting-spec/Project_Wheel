-- ============================================================
-- Life OS — PostgreSQL Schema
-- Run: psql -U lifeos_user -d lifeos -f schema.sql
-- ============================================================

-- Enable uuid generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLE: goals
-- ============================================================
CREATE TABLE IF NOT EXISTS goals (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT        NOT NULL,
  color       TEXT        NOT NULL,
  user_id     UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: tasks
-- ============================================================
CREATE TABLE IF NOT EXISTS tasks (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID,                                          -- optional for now
  pillar_id   UUID          NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  title       VARCHAR(40)   NOT NULL,
  details     TEXT,
  deadline    TIMESTAMPTZ,                                   -- nullable
  completed   BOOLEAN       NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_tasks_pillar_id  ON tasks(pillar_id);
CREATE INDEX IF NOT EXISTS idx_tasks_user_id    ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_deadline   ON tasks(deadline) WHERE deadline IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_tasks_completed  ON tasks(completed);

-- ============================================================
-- TABLE: task_logs (optional)
-- ============================================================
CREATE TABLE IF NOT EXISTS task_logs (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id      UUID        NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
