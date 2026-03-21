-- Add last_run_at column for rate limiting
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_run_at TIMESTAMPTZ;
