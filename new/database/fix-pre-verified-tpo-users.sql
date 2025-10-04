-- Fix Pre-Verified TPO Users
-- This script updates existing users with pre-verified TPO emails to have correct user_type and verification_status

-- Update users with pre-verified TPO emails to have correct user_type and verification_status
UPDATE users 
SET 
    user_type = 'tpo',
    verification_status = 'verified',
    updated_at = NOW()
WHERE email IN ('naeem542005@gmail.com', 'ffkrehan@gmail.com')
  AND (user_type != 'tpo' OR verification_status != 'verified');

-- Verify the update
SELECT 
    email, 
    user_type, 
    verification_status, 
    updated_at
FROM users 
WHERE email IN ('naeem542005@gmail.com', 'ffkrehan@gmail.com');

-- Success message
SELECT 'Pre-verified TPO users updated successfully!' as result;