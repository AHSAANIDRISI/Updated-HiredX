-- Verification System Migration
-- Creates tables for handling verification requests for recruiters and TPOs

-- Verification requests table
CREATE TABLE verification_requests (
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

-- Add indexes for better performance
CREATE INDEX idx_verification_requests_user_id ON verification_requests(user_id);
CREATE INDEX idx_verification_requests_status ON verification_requests(status);
CREATE INDEX idx_verification_requests_requested_role ON verification_requests(requested_role);
CREATE INDEX idx_verification_requests_reviewed_by ON verification_requests(reviewed_by);

-- Add verification status to users table
ALTER TABLE users ADD COLUMN verification_status VARCHAR(20) DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected'));

-- Create trigger to update users verification status when verification_requests status changes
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

CREATE TRIGGER trigger_update_user_verification_status
    AFTER UPDATE OF status ON verification_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_user_verification_status();

-- Insert initial verification status for existing users
UPDATE users SET verification_status = 'verified' WHERE user_type = 'student';
UPDATE users SET verification_status = 'verified' WHERE user_type = 'admin';