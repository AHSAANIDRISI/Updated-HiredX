# Database Connection and Schema Documentation

## Database Connection Details

### Local Development
- **Database Type**: PostgreSQL
- **Host**: localhost
- **Port**: 5432
- **Database Name**: aura_db
- **Username**: postgres
- **Password**: [Set in .env file]

### Environment Variables
Ensure these are set in your `.env` file:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/aura_db
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Database Schema Overview

### Core Tables

#### Users Table
- **Primary Key**: `id` (UUID)
- **Columns**: email, password_hash, first_name, last_name, user_type, email_verified
- **User Types**: student, recruiter, tpo

#### Companies Table
- **Primary Key**: `id` (UUID)
- **Columns**: name, description, industry, company_size, headquarters, website_url, founded_year
- **Company Sizes**: startup, small, medium, large, enterprise

#### Colleges Table
- **Primary Key**: `id` (UUID)
- **Columns**: name, code, address, city, state, country, website_url, established_year, type
- **College Types**: government, private, deemed

#### Jobs Table
- **Primary Key**: `id` (UUID)
- **Key Columns**: company_id, recruiter_id, title, description, job_type, experience_level, location, remote_allowed, salary_min, salary_max, min_experience, max_experience
- **Job Types**: full-time, part-time, internship, contract
- **Experience Levels**: entry, junior, mid, senior

#### Students Table
- **Primary Key**: `id` (UUID)
- **Foreign Keys**: user_id (users), college_id (colleges)
- **Columns**: student_id, major, graduation_year, gpa, skills, bio, github_url, linkedin_url

#### Recruiters Table
- **Primary Key**: `id` (UUID)
- **Foreign Keys**: user_id (users), company_id (companies)
- **Columns**: title, department, phone

#### Applications Table
- **Primary Key**: `id` (UUID)
- **Foreign Keys**: student_id (students), job_id (jobs)
- **Columns**: resume_id, cover_letter, status, applied_at
- **Application Status**: applied, screening, interview, selected, rejected, withdrawn

#### Mock Interviews Table
- **Primary Key**: `id` (UUID)
- **Foreign Keys**: student_id (students), recruiter_id (recruiters)
- **Columns**: title, description, scheduled_at, duration_minutes, interview_type, difficulty_level, status
- **Interview Types**: technical, hr, behavioral, case-study
- **Difficulty Levels**: easy, medium, hard
- **Interview Status**: scheduled, completed, cancelled, no-show

### ENUM Types

```sql
-- User types
CREATE TYPE user_type AS ENUM ('student', 'recruiter', 'tpo');

-- Job related enums
CREATE TYPE job_type AS ENUM ('full-time', 'part-time', 'internship', 'contract');
CREATE TYPE experience_level AS ENUM ('entry', 'junior', 'mid', 'senior');

-- Company and college enums
CREATE TYPE company_size AS ENUM ('startup', 'small', 'medium', 'large', 'enterprise');
CREATE TYPE college_type AS ENUM ('government', 'private', 'deemed');

-- Application and interview enums
CREATE TYPE application_status AS ENUM ('applied', 'screening', 'interview', 'selected', 'rejected', 'withdrawn');
CREATE TYPE interview_type AS ENUM ('technical', 'hr', 'behavioral', 'case-study');
CREATE TYPE interview_status AS ENUM ('scheduled', 'completed', 'cancelled', 'no-show');
CREATE TYPE difficulty_level AS ENUM ('easy', 'medium', 'hard');

-- Notification and other enums
CREATE TYPE notification_type AS ENUM ('application', 'interview', 'message', 'system');
CREATE TYPE partnership_type AS ENUM ('preferred', 'partner', 'sponsor');
CREATE TYPE skill_category AS ENUM ('technical', 'soft', 'language', 'certification');
```

### Row Level Security (RLS)

All tables have RLS enabled with policies that:
- Allow users to read/write their own data
- Restrict access based on user roles
- Use `auth.uid()::uuid` for user identification

### Sample Data

The database includes sample data for:
- 5 colleges (Stanford, MIT, UC Berkeley, CMU, University of Washington)
- 5 companies (TechCorp, StartupXYZ, DataSystems Inc, FinanceFlow, HealthTech Solutions)
- 4 users (2 students, 2 recruiters)
- Sample job postings with proper relationships

## Database Initialization

To initialize the database:
1. Ensure PostgreSQL is running
2. Create the database: `createdb aura_db`
3. Run the initialization script: `psql -d aura_db -f scripts/init-database.sql`

## Testing Connection

Before running tests, verify:
1. Database server is accessible
2. Environment variables are correctly set
3. Database schema is properly initialized
4. Sample data is loaded

## Notes

- All UUID fields use `uuid_generate_v4()` for automatic generation
- Timestamps use `TIMESTAMP WITH TIME ZONE` for proper timezone handling
- Foreign key constraints ensure data integrity
- Indexes are created for performance optimization
- Triggers handle automatic timestamp updates and business logic