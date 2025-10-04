-- Verification System Migration Only
-- This script adds only the verification system components to existing database
-- Run this if you already have the base tables created

-- Add verification_status column to existing users table (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'verification_status') THEN
        ALTER TABLE users ADD COLUMN verification_status VARCHAR(20) DEFAULT 'unverified' 
        CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected'));
    END IF;
END $$;

-- Create verification_requests table (only if it doesn't exist)
CREATE TABLE IF NOT EXISTS verification_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    requested_role VARCHAR(20) NOT NULL CHECK (requested_role IN ('recruiter', 'tpo')),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    
    -- Common verification fields
    full_name VARCHAR(200) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    
    -- Organization details
    organization_name VARCHAR(200) NOT NULL,
    organization_type VARCHAR(50) CHECK (organization_type IN ('company', 'college', 'university')),
    designation VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    employee_id VARCHAR(50),
    
    -- Contact and verification documents
    office_phone VARCHAR(20),
    office_email VARCHAR(255),
    linkedin_url TEXT,
    organization_website TEXT,
    
    -- Document uploads (URLs to uploaded files)
    id_proof_url TEXT,
    employment_proof_url TEXT,
    organization_verification_url TEXT,
    
    -- Additional information
    years_of_experience INTEGER,
    previous_companies TEXT[], -- Array for recruiters
    specialization VARCHAR(100),
    additional_notes TEXT,
    
    -- Approval workflow
    reviewed_by UUID REFERENCES users(id), -- TPO who reviewed
    reviewed_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for verification system (only if they don't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_verification_status') THEN
        CREATE INDEX idx_users_verification_status ON users(verification_status);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_verification_requests_user_id') THEN
        CREATE INDEX idx_verification_requests_user_id ON verification_requests(user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_verification_requests_status') THEN
        CREATE INDEX idx_verification_requests_status ON verification_requests(status);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_verification_requests_requested_role') THEN
        CREATE INDEX idx_verification_requests_requested_role ON verification_requests(requested_role);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_verification_requests_reviewed_by') THEN
        CREATE INDEX idx_verification_requests_reviewed_by ON verification_requests(reviewed_by);
    END IF;
END $$;

-- Update notifications table to include verification type (if column exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'notifications') THEN
        -- Check if the column is an enum type and handle accordingly
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'notifications' AND column_name = 'type' 
                   AND data_type = 'USER-DEFINED') THEN
            -- Handle enum type - add verification to the enum
            ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'verification';
        ELSE
            -- Handle check constraint - drop and recreate
            ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check;
            ALTER TABLE notifications ADD CONSTRAINT notifications_type_check 
            CHECK (type IN ('application', 'interview', 'job', 'system', 'reminder', 'verification'));
        END IF;
    END IF;
END $$;

-- Create trigger function to update users verification status
CREATE OR REPLACE FUNCTION update_user_verification_status()
RETURNS TRIGGER AS $$
BEGIN
    -- Update user verification status based on verification request status
    UPDATE users 
    SET verification_status = NEW.status,
        updated_at = NOW()
    WHERE id = NEW.user_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger (drop if exists first)
DROP TRIGGER IF EXISTS trigger_update_user_verification_status ON verification_requests;
CREATE TRIGGER trigger_update_user_verification_status
    AFTER UPDATE OF status ON verification_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_user_verification_status();

-- Add updated_at trigger for verification_requests
DROP TRIGGER IF EXISTS update_verification_requests_updated_at ON verification_requests;
CREATE TRIGGER update_verification_requests_updated_at BEFORE UPDATE ON verification_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Set initial verification status for existing users
UPDATE users SET verification_status = 'verified' WHERE user_type = 'student' AND verification_status = 'unverified';
UPDATE users SET verification_status = 'verified' WHERE user_type = 'admin' AND verification_status = 'unverified';

-- Enable Row Level Security (RLS) for verification_requests
ALTER TABLE verification_requests ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own verification requests" ON verification_requests;
DROP POLICY IF EXISTS "Users can create own verification requests" ON verification_requests;
DROP POLICY IF EXISTS "Users can update own pending verification requests" ON verification_requests;
DROP POLICY IF EXISTS "TPOs can view all verification requests" ON verification_requests;
DROP POLICY IF EXISTS "TPOs can update verification status" ON verification_requests;
DROP POLICY IF EXISTS "Admins have full access to verification requests" ON verification_requests;

-- RLS Policies for verification_requests
-- Users can view their own verification requests
CREATE POLICY "Users can view own verification requests" ON verification_requests
    FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own verification requests
CREATE POLICY "Users can create own verification requests" ON verification_requests
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending verification requests
CREATE POLICY "Users can update own pending verification requests" ON verification_requests
    FOR UPDATE USING (auth.uid() = user_id AND status = 'pending');

-- TPOs can view all verification requests
CREATE POLICY "TPOs can view all verification requests" ON verification_requests
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.user_type = 'tpo' 
            AND users.verification_status = 'verified'
        )
    );

-- TPOs can update verification request status
CREATE POLICY "TPOs can update verification status" ON verification_requests
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.user_type = 'tpo' 
            AND users.verification_status = 'verified'
        )
    );

-- Admins have full access
CREATE POLICY "Admins have full access to verification requests" ON verification_requests
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.user_type = 'admin'
        )
    );

-- Success message
SELECT 'Verification system migration completed successfully!' as result;