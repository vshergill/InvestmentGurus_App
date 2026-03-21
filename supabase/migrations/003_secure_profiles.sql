-- Secure Profiles Policy
-- Drop the existing insecure policy
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON profiles;

-- Create secure policy
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Ensure RLS is enabled (just in case)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
