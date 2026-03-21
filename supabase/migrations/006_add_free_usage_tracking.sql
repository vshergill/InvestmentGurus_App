-- Add free_reports_used column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS free_reports_used INTEGER DEFAULT 0;

-- Ensure RLS allows users to update their own usage count (implicit in existing policy but good to verify)
