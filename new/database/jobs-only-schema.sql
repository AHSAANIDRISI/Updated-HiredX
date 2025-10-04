-- Jobs-Only Database Schema
-- Simplified schema containing only job-related tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Companies table (required for jobs)
DROP TABLE IF EXISTS jobs CASCADE;
DROP TABLE IF EXISTS recruiters CASCADE;
DROP TABLE IF EXISTS companies CASCADE;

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

-- Recruiters table (required for jobs)
CREATE TABLE recruiters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    company_id UUID REFERENCES companies(id),
    employee_id VARCHAR(50),
    designation VARCHAR(100),
    department VARCHAR(100),
    phone VARCHAR(20),
    office_phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Job postings table (main table)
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

-- Create indexes for better performance
CREATE INDEX idx_companies_name ON companies(name);
CREATE INDEX idx_recruiters_email ON recruiters(email);
CREATE INDEX idx_recruiters_company ON recruiters(company_id);
CREATE INDEX idx_jobs_company ON jobs(company_id);
CREATE INDEX idx_jobs_recruiter ON jobs(recruiter_id);
CREATE INDEX idx_jobs_active ON jobs(is_active);
CREATE INDEX idx_jobs_deadline ON jobs(application_deadline);
CREATE INDEX idx_jobs_type ON jobs(job_type);
CREATE INDEX idx_jobs_experience ON jobs(experience_level);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recruiters_updated_at BEFORE UPDATE ON recruiters
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON jobs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data for testing
INSERT INTO companies (name, description, industry, company_size, website_url, headquarters) VALUES
('TechCorp Solutions', 'Leading technology solutions provider', 'Technology', 'large', 'https://techcorp.com', 'Bangalore'),
('InnovateLabs', 'Innovative software development company', 'Software', 'medium', 'https://innovatelabs.com', 'Mumbai'),
('DataDriven Inc', 'Data analytics and AI solutions', 'Analytics', 'startup', 'https://datadriven.com', 'Hyderabad');

INSERT INTO recruiters (email, first_name, last_name, company_id, designation, department) VALUES
('john.doe@techcorp.com', 'John', 'Doe', (SELECT id FROM companies WHERE name = 'TechCorp Solutions'), 'Senior Recruiter', 'HR'),
('jane.smith@innovatelabs.com', 'Jane', 'Smith', (SELECT id FROM companies WHERE name = 'InnovateLabs'), 'Talent Acquisition Manager', 'People Operations'),
('mike.wilson@datadriven.com', 'Mike', 'Wilson', (SELECT id FROM companies WHERE name = 'DataDriven Inc'), 'Head of Recruitment', 'Human Resources');

INSERT INTO jobs (company_id, recruiter_id, title, description, requirements, job_type, experience_level, min_experience, max_experience, salary_min, salary_max, location, remote_allowed, skills_required, application_deadline) VALUES
(
    (SELECT id FROM companies WHERE name = 'TechCorp Solutions'),
    (SELECT id FROM recruiters WHERE email = 'john.doe@techcorp.com'),
    'Senior Software Engineer',
    'We are looking for a Senior Software Engineer to join our dynamic team and work on cutting-edge projects.',
    'Bachelor''s degree in Computer Science or related field, 5+ years of experience in software development',
    'full-time',
    'senior',
    5,
    8,
    1200000,
    1800000,
    'Bangalore',
    true,
    ARRAY['JavaScript', 'React', 'Node.js', 'Python', 'AWS'],
    '2024-03-15'
),
(
    (SELECT id FROM companies WHERE name = 'InnovateLabs'),
    (SELECT id FROM recruiters WHERE email = 'jane.smith@innovatelabs.com'),
    'Frontend Developer',
    'Join our frontend team to build amazing user experiences with modern web technologies.',
    'Experience with React, TypeScript, and modern CSS frameworks',
    'full-time',
    'mid',
    2,
    5,
    800000,
    1200000,
    'Mumbai',
    false,
    ARRAY['React', 'TypeScript', 'CSS', 'HTML', 'JavaScript'],
    '2024-02-28'
),
(
    (SELECT id FROM companies WHERE name = 'DataDriven Inc'),
    (SELECT id FROM recruiters WHERE email = 'mike.wilson@datadriven.com'),
    'Data Scientist Intern',
    'Exciting internship opportunity to work with real-world data and machine learning projects.',
    'Currently pursuing degree in Data Science, Statistics, or related field',
    'internship',
    'entry',
    0,
    1,
    25000,
    40000,
    'Hyderabad',
    true,
    ARRAY['Python', 'SQL', 'Machine Learning', 'Statistics', 'Pandas'],
    '2024-02-20'
);