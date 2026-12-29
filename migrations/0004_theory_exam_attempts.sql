-- Centrally stored Theory Bank examination attempts.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS theory_exam_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  theorist_id TEXT NOT NULL,
  theorist_name TEXT NOT NULL,
  total_questions INTEGER NOT NULL CHECK(total_questions BETWEEN 1 AND 100),
  answered_count INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  score INTEGER NOT NULL,
  max_score INTEGER NOT NULL,
  percentage REAL NOT NULL,
  duration_seconds INTEGER NOT NULL,
  elapsed_seconds INTEGER NOT NULL,
  responses_json TEXT NOT NULL,
  submitted_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_theory_attempts_user_date ON theory_exam_attempts(user_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_theory_attempts_theorist_date ON theory_exam_attempts(theorist_id, submitted_at DESC);
