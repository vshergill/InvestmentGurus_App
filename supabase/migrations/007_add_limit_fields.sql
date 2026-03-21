-- Add usage limit columns to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS runs_limit INTEGER DEFAULT 50;

ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS billing_cycle_start TIMESTAMPTZ DEFAULT now();

-- Index for billing cycle logic (though unnecessary given small user base, good practice)
-- CREATE INDEX IF NOT EXISTS idx_profiles_billing_cycle ON profiles(billing_cycle_start);
