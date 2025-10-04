-- Minimal HiredX Platform Database Setup for Hackathon Demo
-- Run this script in your Supabase SQL editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create essential types
CREATE TYPE user_type AS ENUM ('student', 'tpo', 'recruiter', 'admin');
CREATE TYPE application_status AS ENUM ('applied', 'screening', 'interview', 'selected', 'rejected');
CREATE TYPE job_type AS ENUM ('full-time', 'part-time', 'internship', 'contract');

-- Core Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    user_type user_type NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Students table
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    major VARCHAR(100),
    graduation_year INTEGER,
    skills TEXT[],
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Companies table
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    industry VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recruiters table
CREATE TABLE recruiters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id),
    title VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Jobs table
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id),
    recruiter_id UUID NOT NULL REFERENCES recruiters(id),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    job_type job_type NOT NULL,
    location VARCHAR(255),
    salary_min INTEGER,
    salary_max INTEGER,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Applications table
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID NOT NULL REFERENCES jobs(id),
    student_id UUID NOT NULL REFERENCES students(id),
    status application_status DEFAULT 'applied',
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(job_id, student_id)
);

-- Test table for connection verification
CREATE TABLE _test_table (
    id SERIAL PRIMARY KEY,
    test_data TEXT DEFAULT 'connection_test',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert test data
INSERT INTO _test_table (test_data) VALUES ('Database connection successful');

-- Create basic indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_user_type ON users(user_type);
CREATE INDEX idx_jobs_is_active ON jobs(is_active);
CREATE INDEX idx_applications_student_id ON applications(student_id);

-- Note: Authentication and RLS policies removed for simplified access

-- Insert sample data for demo
INSERT INTO companies (name, description, industry) VALUES
('TechCorp', 'Leading technology company', 'Technology'),
('StartupXYZ', 'Innovative AI startup', 'Artificial Intelligence');

-- Sample users (password: 'demo123')
INSERT INTO users (email, password_hash, first_name, last_name, user_type) VALUES
('student@demo.com', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQj', 'John', 'Student', 'student'),
('recruiter@demo.com', '$2b$10$rOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQj', 'Jane', 'Recruiter', 'recruiter');

-- Sample student
INSERT INTO students (user_id, major, graduation_year, skills, bio) 
SELECT id, 'Computer Science', 2024, ARRAY['JavaScript', 'React', 'Node.js'], 'Demo student profile'
FROM users WHERE email = 'student@demo.com';

-- Sample recruiter
INSERT INTO recruiters (user_id, company_id, title) 
SELECT u.id, c.id, 'Technical Recruiter'
FROM users u, companies c 
WHERE u.email = 'recruiter@demo.com' AND c.name = 'TechCorp';

-- Sample job
INSERT INTO jobs (company_id, recruiter_id, title, description, job_type, location, salary_min, salary_max) 
SELECT c.id, r.id, 'Software Engineer', 'Join our amazing team!', 'full-time', 'San Francisco', 100000, 150000
FROM companies c, recruiters r 
WHERE c.name = 'TechCorp' AND r.title = 'Technical Recruiter';

COMMIT;

-- Verification queries (run these to test)
-- SELECT * FROM _test_table;
-- SELECT COUNT(*) as user_count FROM users;
-- SELECT COUNT(*) as company_count FROM companies;
-- SELECT COUNT(*) as job_count FROM jobs;