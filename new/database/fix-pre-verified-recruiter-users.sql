-- Fix Pre-Verified Recruiter Users
-- This script updates existing users with pre-verified recruiter emails to have correct user_type and verification_status
-- Update users with pre-verified recruiter emails to have correct user_type and verification_status
UPDATE users 
SET
    user_type = 'recruiter',
    verification_status = 'verified',
    updated_at = NOW()
WHERE email IN ('7rehan786@gmail.com', 'ahsaan.221220.co@mhssce.ac.in')
  AND (user_type != 'recruiter' OR verification_status != 'verified');

-- Verify the update
SELECT 
    email, 
    user_type, 
    verification_status, 
    updated_at
FROM users 
WHERE email IN ('7rehan786@gmail.com', 'ahsaan.221220.co@mhssce.ac.in');

-- Success message
SELECT 'Pre-verified recruiter users updated successfully!' as result;