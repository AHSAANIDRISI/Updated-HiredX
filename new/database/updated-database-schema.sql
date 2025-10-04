-- HiredX Database Schema with Verification System
-- AI-powered platform connecting Students, TPOs & Recruiters
-- Updated to include verification system for recruiters and TPOs

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (base table for all user types)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('student', 'tpo', 'recruiter', 'admin')),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    profile_picture_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    verification_status VARCHAR(20) DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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

-- Students table
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    student_id VARCHAR(50) UNIQUE,
    college_id UUID,
    course VARCHAR(100),
    branch VARCHAR(100),
    year_of_study INTEGER CHECK (year_of_study BETWEEN 1 AND 6),
    graduation_year INTEGER,
    cgpa DECIMAL(4,2) CHECK (cgpa BETWEEN 0 AND 10),
    skills TEXT[], -- Array of skills
    linkedin_url TEXT,
    github_url TEXT,
    portfolio_url TEXT,
    bio TEXT,
    location VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Colleges table
CREATE TABLE colleges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    code VARCHAR(20) UNIQUE,
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100) DEFAULT 'India',
    website_url TEXT,
    established_year INTEGER,
    type VARCHAR(50) CHECK (type IN ('government', 'private', 'deemed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- TPOs (Training and Placement Officers) table
CREATE TABLE tpos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    college_id UUID REFERENCES colleges(id),
    employee_id VARCHAR(50),
    department VARCHAR(100),
    designation VARCHAR(100),
    office_phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Companies table
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    industry VARCHAR(100),
    company_size VARCHAR(50) CHECK (company_size IN ('startup', 'small', 'medium', 'large', 'enterprise')),
    website_url TEXT,
    logo_url TEXT,
    headquarters VARCHAR(100),
    founded_year INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recruiters table
CREATE TABLE recruiters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id),
    employee_id VARCHAR(50),
    designation VARCHAR(100),
    department VARCHAR(100),
    office_phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Job postings table
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id),
    recruiter_id UUID REFERENCES recruiters(id),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT,
    responsibilities TEXT,
    job_type VARCHAR(50) CHECK (job_type IN ('full-time', 'part-time', 'internship', 'contract')),
    experience_level VARCHAR(50) CHECK (experience_level IN ('entry', 'junior', 'mid', 'senior', 'lead')),
    min_experience INTEGER DEFAULT 0,
    max_experience INTEGER,
    salary_min DECIMAL(12,2),
    salary_max DECIMAL(12,2),
    currency VARCHAR(10) DEFAULT 'INR',
    location VARCHAR(100),
    remote_allowed BOOLEAN DEFAULT FALSE,
    skills_required TEXT[],
    application_deadline DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Resumes table
CREATE TABLE resumes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    title VARCHAR(200),
    file_url TEXT,
    file_name VARCHAR(255),
    file_size INTEGER,
    parsed_content JSONB, -- Structured resume data
    ai_score INTEGER CHECK (ai_score BETWEEN 0 AND 100),
    ai_feedback JSONB, -- AI analysis and suggestions
    is_primary BOOLEAN DEFAULT FALSE,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Job applications table
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID REFERENCES jobs(id),
    student_id UUID REFERENCES students(id),
    resume_id UUID REFERENCES resumes(id),
    cover_letter TEXT,
    status VARCHAR(50) DEFAULT 'applied' CHECK (status IN ('applied', 'screening', 'interview', 'selected', 'rejected', 'withdrawn')),
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(job_id, student_id) -- Prevent duplicate applications
);

-- Mock interviews table
CREATE TABLE mock_interviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id),
    interview_type VARCHAR(50) CHECK (interview_type IN ('technical', 'hr', 'behavioral', 'case-study')),
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
    duration_minutes INTEGER,
    questions JSONB, -- Array of questions asked
    responses JSONB, -- Student responses
    ai_score INTEGER CHECK (ai_score BETWEEN 0 AND 100),
    ai_feedback JSONB, -- Detailed feedback
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Interview schedules table (for real interviews)
CREATE TABLE interview_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID REFERENCES applications(id),
    interviewer_name VARCHAR(100),
    interviewer_email VARCHAR(255),
    interview_type VARCHAR(50),
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    duration_minutes INTEGER DEFAULT 60,
    meeting_link TEXT,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'rescheduled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) CHECK (type IN ('application', 'interview', 'job', 'system', 'reminder', 'verification')),
    is_read BOOLEAN DEFAULT FALSE,
    action_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Analytics events table
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB,
    session_id VARCHAR(100),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- College-Company partnerships table
CREATE TABLE college_company_partnerships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    college_id UUID REFERENCES colleges(id),
    company_id UUID REFERENCES companies(id),
    partnership_type VARCHAR(50) CHECK (partnership_type IN ('placement', 'internship', 'training', 'research')),
    start_date DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(college_id, company_id, partnership_type)
);

-- Skills master table
CREATE TABLE skills_master (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50) CHECK (category IN ('technical', 'soft', 'language', 'certification')),
    description TEXT,
    is_trending BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_type ON users(user_type);
CREATE INDEX idx_users_verification_status ON users(verification_status);
CREATE INDEX idx_verification_requests_user_id ON verification_requests(user_id);
CREATE INDEX idx_verification_requests_status ON verification_requests(status);
CREATE INDEX idx_verification_requests_requested_role ON verification_requests(requested_role);
CREATE INDEX idx_verification_requests_reviewed_by ON verification_requests(reviewed_by);
CREATE INDEX idx_students_college ON students(college_id);
CREATE INDEX idx_students_graduation_year ON students(graduation_year);
CREATE INDEX idx_jobs_company ON jobs(company_id);
CREATE INDEX idx_jobs_active ON jobs(is_active);
CREATE INDEX idx_jobs_deadline ON jobs(application_deadline);
CREATE INDEX idx_applications_job ON applications(job_id);
CREATE INDEX idx_applications_student ON applications(student_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_resumes_student ON resumes(student_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read);

-- Add foreign key constraint for students-colleges
ALTER TABLE students ADD CONSTRAINT fk_students_college 
    FOREIGN KEY (college_id) REFERENCES colleges(id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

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

-- Add updated_at triggers to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_verification_requests_updated_at BEFORE UPDATE ON verification_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_colleges_updated_at BEFORE UPDATE ON colleges
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tpos_updated_at BEFORE UPDATE ON tpos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recruiters_updated_at BEFORE UPDATE ON recruiters
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON jobs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_resumes_updated_at BEFORE UPDATE ON resumes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_interview_schedules_updated_at BEFORE UPDATE ON interview_schedules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert initial verification status for existing users
UPDATE users SET verification_status = 'verified' WHERE user_type = 'student';
UPDATE users SET verification_status = 'verified' WHERE user_type = 'admin';

-- Insert some sample skills
INSERT INTO skills_master (name, category, is_trending) VALUES
('JavaScript', 'technical', true),
('Python', 'technical', true),
('React', 'technical', true),
('Node.js', 'technical', true),
('SQL', 'technical', true),
('Communication', 'soft', false),
('Leadership', 'soft', false),
('Problem Solving', 'soft', false),
('English', 'language', false),
('Hindi', 'language', false);

-- Sample college data
INSERT INTO colleges (name, code, city, state, type) VALUES
('Indian Institute of Technology Delhi', 'IITD', 'New Delhi', 'Delhi', 'government'),
('Indian Institute of Technology Bombay', 'IITB', 'Mumbai', 'Maharashtra', 'government'),
('Delhi Technological University', 'DTU', 'New Delhi', 'Delhi', 'government'),
('Birla Institute of Technology and Science', 'BITS', 'Pilani', 'Rajasthan', 'private');

-- Enable Row Level Security (RLS) for verification_requests
ALTER TABLE verification_requests ENABLE ROW LEVEL SECURITY;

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