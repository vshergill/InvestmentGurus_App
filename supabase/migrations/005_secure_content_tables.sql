-- Enable RLS on content tables
ALTER TABLE IF EXISTS reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS thesis_results ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can view own reports" ON reports;
DROP POLICY IF EXISTS "Users can create own reports" ON reports;
DROP POLICY IF EXISTS "Users can delete own reports" ON reports;

DROP POLICY IF EXISTS "Users can view own thesis results" ON thesis_results;
DROP POLICY IF EXISTS "Users can create own thesis results" ON thesis_results;
DROP POLICY IF EXISTS "Users can delete own thesis results" ON thesis_results;

-- Reports Policies
CREATE POLICY "Users can view own reports" ON reports
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own reports" ON reports
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reports" ON reports
  FOR DELETE USING (auth.uid() = user_id);

-- Thesis Policies
CREATE POLICY "Users can view own thesis results" ON thesis_results
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own thesis results" ON thesis_results
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own thesis results" ON thesis_results
  FOR DELETE USING (auth.uid() = user_id);
