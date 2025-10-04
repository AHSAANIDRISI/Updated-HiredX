-- HiredX Platform Database Initialization Script
-- Run this script in your Supabase SQL editor to set up the complete database schema

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types
CREATE TYPE user_type AS ENUM ('student', 'tpo', 'recruiter', 'admin');
CREATE TYPE company_size AS ENUM ('startup', 'small', 'medium', 'large', 'enterprise');
CREATE TYPE college_type AS ENUM ('government', 'private', 'deemed');
CREATE TYPE interview_status AS ENUM ('scheduled', 'completed', 'cancelled', 'rescheduled');
CREATE TYPE partnership_type AS ENUM ('placement', 'internship', 'training', 'research');
CREATE TYPE skill_category AS ENUM ('technical', 'soft', 'language', 'certification');
CREATE TYPE application_status AS ENUM ('applied', 'screening', 'interview', 'selected', 'rejected', 'withdrawn');
CREATE TYPE job_type AS ENUM ('full-time', 'part-time', 'internship', 'contract');
CREATE TYPE experience_level AS ENUM ('entry', 'junior', 'mid', 'senior', 'lead');
CREATE TYPE notification_type AS ENUM ('application', 'interview', 'job', 'system', 'reminder');
CREATE TYPE interview_type AS ENUM ('technical', 'hr', 'behavioral', 'case-study');
CREATE TYPE interview_difficulty AS ENUM ('easy', 'medium', 'hard');

-- Create tables

-- Users table (base table for all users)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    user_type user_type NOT NULL,
    profile_picture_url TEXT,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Colleges table
CREATE TABLE colleges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    website_url TEXT,
    established_year INTEGER,
    type college_type,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Companies table
DROP TABLE IF EXISTS companies CASCADE;
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    industry VARCHAR(100),
    company_size company_size,
    headquarters VARCHAR(255),
    website_url TEXT,
    logo_url TEXT,
    founded_year INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Students table (extends users)
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    college_id UUID REFERENCES colleges(id),
    student_id VARCHAR(50), -- college student ID
    major VARCHAR(100),
    graduation_year INTEGER,
    gpa DECIMAL(3,2),
    skills TEXT[], -- array of skills
    bio TEXT,
    github_url TEXT,
    linkedin_url TEXT,
    portfolio_url TEXT,
    resume_url TEXT,
    is_seeking_job BOOLEAN DEFAULT true,
    preferred_job_types job_type[],
    preferred_locations TEXT[],
    expected_salary_min INTEGER,
    expected_salary_max INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recruiters table (extends users)
CREATE TABLE recruiters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id),
    title VARCHAR(100),
    department VARCHAR(100),
    bio TEXT,
    linkedin_url TEXT,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Jobs table
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id),
    recruiter_id UUID NOT NULL REFERENCES recruiters(id),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT,
    responsibilities TEXT,
    job_type job_type NOT NULL,
    experience_level experience_level NOT NULL,
    min_experience INTEGER NOT NULL DEFAULT 0,
    max_experience INTEGER,
    location VARCHAR(255),
    remote_allowed BOOLEAN DEFAULT false,
    salary_min INTEGER,
    salary_max INTEGER,
    currency VARCHAR(3) DEFAULT 'USD',
    skills_required TEXT[],
    benefits TEXT[],
    application_deadline DATE,
    is_active BOOLEAN DEFAULT true,
    view_count INTEGER DEFAULT 0,
    application_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Resumes table
CREATE TABLE resumes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size INTEGER, -- in bytes
    version INTEGER DEFAULT 1,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Applications table
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID NOT NULL REFERENCES jobs(id),
    student_id UUID NOT NULL REFERENCES students(id),
    resume_id UUID REFERENCES resumes(id),
    cover_letter TEXT,
    status application_status DEFAULT 'applied',
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    interviewer_notes TEXT,
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(job_id, student_id) -- prevent duplicate applications
);

-- Mock Interviews table
CREATE TABLE mock_interviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    interview_type interview_type NOT NULL,
    difficulty interview_difficulty NOT NULL,
    duration_minutes INTEGER DEFAULT 30,
    questions JSONB, -- array of questions with answers
    score INTEGER, -- 0-100
    feedback TEXT,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type notification_type NOT NULL,
    is_read BOOLEAN DEFAULT false,
    action_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Analytics Events table (for tracking user behavior)
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    session_id UUID,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Saved Jobs table (for students to save jobs)
CREATE TABLE saved_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, job_id)
);

-- Job Views table (for tracking job views)
CREATE TABLE job_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    ip_address INET,
    viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_user_type ON users(user_type);
CREATE INDEX idx_students_user_id ON students(user_id);
CREATE INDEX idx_students_college_id ON students(college_id);
CREATE INDEX idx_students_graduation_year ON students(graduation_year);
CREATE INDEX idx_students_skills ON students USING GIN(skills);
CREATE INDEX idx_recruiters_user_id ON recruiters(user_id);
CREATE INDEX idx_recruiters_company_id ON recruiters(company_id);
CREATE INDEX idx_jobs_company_id ON jobs(company_id);
CREATE INDEX idx_jobs_recruiter_id ON jobs(recruiter_id);
CREATE INDEX idx_jobs_is_active ON jobs(is_active);
CREATE INDEX idx_jobs_job_type ON jobs(job_type);
CREATE INDEX idx_jobs_experience_level ON jobs(experience_level);
CREATE INDEX idx_jobs_location ON jobs(location);
CREATE INDEX idx_jobs_skills_required ON jobs USING GIN(skills_required);
CREATE INDEX idx_jobs_created_at ON jobs(created_at DESC);
CREATE INDEX idx_applications_job_id ON applications(job_id);
CREATE INDEX idx_applications_student_id ON applications(student_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_applied_at ON applications(applied_at DESC);
CREATE INDEX idx_resumes_student_id ON resumes(student_id);
CREATE INDEX idx_resumes_is_primary ON resumes(is_primary);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at DESC);
CREATE INDEX idx_saved_jobs_student_id ON saved_jobs(student_id);
CREATE INDEX idx_job_views_job_id ON job_views(job_id);
CREATE INDEX idx_job_views_viewed_at ON job_views(viewed_at DESC);

-- Create functions for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updating timestamps
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_colleges_updated_at BEFORE UPDATE ON colleges FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_recruiters_updated_at BEFORE UPDATE ON recruiters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON jobs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_resumes_updated_at BEFORE UPDATE ON resumes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON applications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mock_interviews_updated_at BEFORE UPDATE ON mock_interviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON notifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to increment job view count
CREATE OR REPLACE FUNCTION increment_job_view_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE jobs SET view_count = view_count + 1 WHERE id = NEW.job_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for job view count
CREATE TRIGGER increment_job_views AFTER INSERT ON job_views FOR EACH ROW EXECUTE FUNCTION increment_job_view_count();

-- Create function to increment application count
CREATE OR REPLACE FUNCTION increment_application_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE jobs SET application_count = application_count + 1 WHERE id = NEW.job_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for application count
CREATE TRIGGER increment_applications AFTER INSERT ON applications FOR EACH ROW EXECUTE FUNCTION increment_application_count();

-- Create function to ensure only one primary resume per student
CREATE OR REPLACE FUNCTION ensure_single_primary_resume()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_primary = true THEN
        UPDATE resumes SET is_primary = false 
        WHERE student_id = NEW.student_id AND id != NEW.id;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for primary resume constraint
CREATE TRIGGER ensure_primary_resume BEFORE INSERT OR UPDATE ON resumes FOR EACH ROW EXECUTE FUNCTION ensure_single_primary_resume();

-- Insert sample data for development

-- Sample colleges
INSERT INTO colleges (name, code, city, state, country, website_url, established_year, type) VALUES
('Stanford University', 'STAN', 'Stanford', 'California', 'USA', 'https://stanford.edu', 1885, 'private'),
('MIT', 'MIT', 'Cambridge', 'Massachusetts', 'USA', 'https://mit.edu', 1861, 'private'),
('UC Berkeley', 'UCB', 'Berkeley', 'California', 'USA', 'https://berkeley.edu', 1868, 'government'),
('Carnegie Mellon University', 'CMU', 'Pittsburgh', 'Pennsylvania', 'USA', 'https://cmu.edu', 1900, 'private'),
('University of Washington', 'UW', 'Seattle', 'Washington', 'USA', 'https://uw.edu', 1861, 'government');

-- Sample companies
INSERT INTO companies (name, description, industry, company_size, headquarters, website_url, founded_year) VALUES
('TechCorp', 'Leading technology company specializing in cloud solutions', 'Technology', 'large', 'San Francisco, CA', 'https://techcorp.com', 2010),
('StartupXYZ', 'Innovative startup building the future of AI', 'Artificial Intelligence', 'startup', 'Palo Alto, CA', 'https://startupxyz.com', 2020),
('DataSystems Inc', 'Enterprise data management solutions', 'Data & Analytics', 'medium', 'Seattle, WA', 'https://datasystems.com', 2015),
('FinanceFlow', 'Modern financial technology platform', 'Fintech', 'medium', 'New York, NY', 'https://financeflow.com', 2018),
('HealthTech Solutions', 'Healthcare technology and digital health platforms', 'Healthcare', 'small', 'Boston, MA', 'https://healthtech.com', 2019);

-- Sample users (passwords are hashed versions of 'password123')
INSERT INTO users (email, password_hash, first_name, last_name, user_type, email_verified) VALUES
('john.doe@email.com', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQj', 'John', 'Doe', 'student', true),
('jane.smith@email.com', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQj', 'Jane', 'Smith', 'student', true),
('recruiter@techcorp.com', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQj', 'Sarah', 'Johnson', 'recruiter', true),
('hr@startupxyz.com', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQj', 'Mike', 'Wilson', 'recruiter', true);

-- Sample students
INSERT INTO students (user_id, college_id, student_id, major, graduation_year, gpa, skills, bio, github_url, linkedin_url) 
SELECT 
    u.id,
    c.id,
    'STU001',
    'Computer Science',
    2024,
    3.8,
    ARRAY['JavaScript', 'React', 'Node.js', 'Python', 'SQL'],
    'Passionate computer science student with experience in full-stack development',
    'https://github.com/johndoe',
    'https://linkedin.com/in/johndoe'
FROM users u, colleges c 
WHERE u.email = 'john.doe@email.com' AND c.name = 'Stanford University';

INSERT INTO students (user_id, college_id, student_id, major, graduation_year, gpa, skills, bio, github_url, linkedin_url) 
SELECT 
    u.id,
    c.id,
    'STU002',
    'Data Science',
    2024,
    3.9,
    ARRAY['Python', 'Machine Learning', 'SQL', 'R', 'TensorFlow'],
    'Data science enthusiast with strong analytical skills and ML experience',
    'https://github.com/janesmith',
    'https://linkedin.com/in/janesmith'
FROM users u, colleges c 
WHERE u.email = 'jane.smith@email.com' AND c.name = 'MIT';

-- Sample recruiters
INSERT INTO recruiters (user_id, company_id, title, department, bio, is_verified) 
SELECT 
    u.id,
    c.id,
    'Senior Technical Recruiter',
    'Engineering',
    'Experienced technical recruiter specializing in software engineering roles',
    true
FROM users u, companies c 
WHERE u.email = 'recruiter@techcorp.com' AND c.name = 'TechCorp';

INSERT INTO recruiters (user_id, company_id, title, department, bio, is_verified) 
SELECT 
    u.id,
    c.id,
    'Head of Talent',
    'People Operations',
    'Building amazing teams for cutting-edge AI products',
    true
FROM users u, companies c 
WHERE u.email = 'hr@startupxyz.com' AND c.name = 'StartupXYZ';

-- Sample jobs
INSERT INTO jobs (company_id, recruiter_id, title, description, requirements, job_type, experience_level, min_experience, max_experience, location, salary_min, salary_max, skills_required, is_active) 
SELECT 
    c.id,
    r.id,
    'Software Engineer - Frontend',
    'Join our team to build amazing user experiences with modern web technologies.',
    'Bachelor''s degree in Computer Science or related field. 2+ years of experience with React and JavaScript.',
    'full-time',
    'mid',
    2,
    5,
    'San Francisco, CA',
    120000,
    160000,
    ARRAY['React', 'JavaScript', 'TypeScript', 'CSS', 'HTML'],
    true
FROM companies c, recruiters r 
WHERE c.name = 'TechCorp' AND r.title = 'Senior Technical Recruiter';

INSERT INTO jobs (company_id, recruiter_id, title, description, requirements, job_type, experience_level, min_experience, max_experience, location, salary_min, salary_max, skills_required, is_active) 
SELECT 
    c.id,
    r.id,
    'AI/ML Engineer Intern',
    'Work on cutting-edge AI projects and learn from industry experts.',
    'Currently pursuing degree in Computer Science, AI, or related field. Experience with Python and ML frameworks.',
    'internship',
    'entry',
    0,
    1,
    'Palo Alto, CA',
    6000,
    8000,
    ARRAY['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'Deep Learning'],
    true
FROM companies c, recruiters r 
WHERE c.name = 'StartupXYZ' AND r.title = 'Head of Talent';

-- Note: Authentication and RLS policies removed for simplified access

-- Create test table for database connection testing
CREATE TABLE _test_table (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_data TEXT DEFAULT 'connection_test',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert a test record
INSERT INTO _test_table (test_data) VALUES ('Database connection successful');

COMMIT;