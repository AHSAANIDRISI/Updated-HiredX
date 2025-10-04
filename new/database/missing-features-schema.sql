-- Missing Features Database Schema
-- Job Fair System and Training Modules Implementation
-- Created to complete the HiredX platform database structure

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- JOB FAIR SYSTEM TABLES
-- =====================================================

-- Job Fair Events Table
CREATE TABLE job_fair_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(300) NOT NULL,
    description TEXT,
    event_type VARCHAR(50) CHECK (event_type IN ('virtual', 'hybrid', 'physical')) DEFAULT 'virtual',
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    registration_start TIMESTAMP WITH TIME ZONE NOT NULL,
    registration_end TIMESTAMP WITH TIME ZONE NOT NULL,
    max_participants INTEGER,
    current_participants INTEGER DEFAULT 0,
    event_banner_url TEXT,
    meeting_platform VARCHAR(100), -- Zoom, Teams, etc.
    meeting_link TEXT,
    meeting_password VARCHAR(100),
    organizer_id UUID REFERENCES users(id),
    college_id UUID REFERENCES colleges(id),
    target_audience TEXT[], -- Array of target roles/years
    skills_focus TEXT[], -- Array of skills/technologies
    industry_focus TEXT[], -- Array of industries
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT valid_event_dates CHECK (end_date > start_date),
    CONSTRAINT valid_registration_dates CHECK (registration_end > registration_start)
);

-- Event Registrations Table
CREATE TABLE event_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES job_fair_events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    registration_status VARCHAR(20) DEFAULT 'registered' CHECK (registration_status IN ('registered', 'confirmed', 'attended', 'cancelled')),
    registration_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    attendance_confirmed_at TIMESTAMP WITH TIME ZONE,
    feedback_rating INTEGER CHECK (feedback_rating BETWEEN 1 AND 5),
    feedback_comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(event_id, user_id) -- Prevent duplicate registrations
);

-- Company Booths Table
CREATE TABLE company_booths (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES job_fair_events(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    recruiter_id UUID REFERENCES recruiters(id),
    booth_name VARCHAR(200) NOT NULL,
    booth_description TEXT,
    booth_banner_url TEXT,
    booth_logo_url TEXT,
    meeting_room_link TEXT,
    available_positions TEXT[], -- Array of open positions
    booth_materials JSONB, -- Brochures, videos, etc.
    max_visitors INTEGER DEFAULT 50,
    current_visitors INTEGER DEFAULT 0,
    booth_status VARCHAR(20) DEFAULT 'active' CHECK (booth_status IN ('active', 'busy', 'offline')),
    setup_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(event_id, company_id) -- One booth per company per event
);

-- Booth Visits Table
CREATE TABLE booth_visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booth_id UUID REFERENCES company_booths(id) ON DELETE CASCADE,
    visitor_id UUID REFERENCES users(id) ON DELETE CASCADE,
    visit_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    visit_end TIMESTAMP WITH TIME ZONE,
    interaction_type VARCHAR(50) CHECK (interaction_type IN ('chat', 'video_call', 'document_view', 'application_submit')),
    interaction_notes TEXT,
    follow_up_requested BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Event Sessions Table (for scheduled presentations/talks)
CREATE TABLE event_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES job_fair_events(id) ON DELETE CASCADE,
    session_title VARCHAR(300) NOT NULL,
    session_description TEXT,
    presenter_name VARCHAR(200),
    presenter_company VARCHAR(200),
    session_type VARCHAR(50) CHECK (session_type IN ('presentation', 'panel', 'workshop', 'networking')) DEFAULT 'presentation',
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    meeting_link TEXT,
    max_attendees INTEGER,
    current_attendees INTEGER DEFAULT 0,
    session_materials JSONB, -- Slides, documents, etc.
    is_recorded BOOLEAN DEFAULT FALSE,
    recording_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT valid_session_times CHECK (end_time > start_time)
);

-- Session Attendees Table
CREATE TABLE session_attendees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES event_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    attendance_status VARCHAR(20) DEFAULT 'registered' CHECK (attendance_status IN ('registered', 'attended', 'no_show')),
    joined_at TIMESTAMP WITH TIME ZONE,
    left_at TIMESTAMP WITH TIME ZONE,
    feedback_rating INTEGER CHECK (feedback_rating BETWEEN 1 AND 5),
    feedback_comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(session_id, user_id) -- Prevent duplicate registrations
);

-- =====================================================
-- TRAINING MODULES SYSTEM TABLES
-- =====================================================

-- Training Categories Table
CREATE TABLE training_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50), -- Icon name for UI
    color VARCHAR(20), -- Color code for UI
    parent_category_id UUID REFERENCES training_categories(id), -- For subcategories
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Training Courses Table
CREATE TABLE training_courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(300) NOT NULL,
    description TEXT,
    short_description VARCHAR(500),
    category_id UUID REFERENCES training_categories(id),
    instructor_name VARCHAR(200),
    instructor_bio TEXT,
    instructor_image_url TEXT,
    course_image_url TEXT,
    course_video_url TEXT, -- Intro/preview video
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
    estimated_duration_hours INTEGER DEFAULT 0,
    prerequisites TEXT[], -- Array of prerequisite skills/courses
    learning_objectives TEXT[], -- Array of learning outcomes
    target_audience TEXT[], -- Array of target roles/levels
    skills_covered TEXT[], -- Array of skills taught
    course_type VARCHAR(50) CHECK (course_type IN ('self_paced', 'instructor_led', 'hybrid')) DEFAULT 'self_paced',
    enrollment_limit INTEGER,
    current_enrollments INTEGER DEFAULT 0,
    price DECIMAL(10,2) DEFAULT 0.00,
    currency VARCHAR(10) DEFAULT 'INR',
    is_free BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    is_published BOOLEAN DEFAULT FALSE,
    certificate_available BOOLEAN DEFAULT TRUE,
    rating_average DECIMAL(3,2) DEFAULT 0.00,
    rating_count INTEGER DEFAULT 0,
    enrollment_count INTEGER DEFAULT 0,
    completion_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Course Lessons Table
CREATE TABLE course_lessons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES training_courses(id) ON DELETE CASCADE,
    title VARCHAR(300) NOT NULL,
    description TEXT,
    lesson_type VARCHAR(50) CHECK (lesson_type IN ('video', 'text', 'quiz', 'assignment', 'interactive', 'document')) DEFAULT 'video',
    content TEXT, -- Text content or HTML
    video_url TEXT,
    video_duration_seconds INTEGER,
    document_url TEXT,
    interactive_content JSONB, -- For interactive lessons
    lesson_order INTEGER NOT NULL,
    estimated_duration_minutes INTEGER DEFAULT 0,
    is_preview BOOLEAN DEFAULT FALSE, -- Can be accessed without enrollment
    is_mandatory BOOLEAN DEFAULT TRUE,
    prerequisites TEXT[], -- Array of prerequisite lesson IDs
    learning_objectives TEXT[], -- Array of lesson-specific objectives
    resources JSONB, -- Additional resources, links, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(course_id, lesson_order) -- Ensure unique ordering within course
);

-- Course Enrollments Table
CREATE TABLE course_enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES training_courses(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    enrollment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    enrollment_status VARCHAR(20) DEFAULT 'active' CHECK (enrollment_status IN ('active', 'completed', 'dropped', 'suspended')),
    progress_percentage DECIMAL(5,2) DEFAULT 0.00,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    completion_date TIMESTAMP WITH TIME ZONE,
    certificate_issued_at TIMESTAMP WITH TIME ZONE,
    certificate_url TEXT,
    total_time_spent_minutes INTEGER DEFAULT 0,
    final_score DECIMAL(5,2),
    feedback_rating INTEGER CHECK (feedback_rating BETWEEN 1 AND 5),
    feedback_comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(course_id, student_id) -- Prevent duplicate enrollments
);

-- Student Lesson Progress Table
CREATE TABLE student_lesson_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enrollment_id UUID REFERENCES course_enrollments(id) ON DELETE CASCADE,
    lesson_id UUID REFERENCES course_lessons(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    progress_status VARCHAR(20) DEFAULT 'not_started' CHECK (progress_status IN ('not_started', 'in_progress', 'completed', 'skipped')),
    progress_percentage DECIMAL(5,2) DEFAULT 0.00,
    time_spent_minutes INTEGER DEFAULT 0,
    first_accessed_at TIMESTAMP WITH TIME ZONE,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    score DECIMAL(5,2), -- For quizzes/assessments
    attempts_count INTEGER DEFAULT 0,
    notes TEXT, -- Student's personal notes
    bookmarked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(enrollment_id, lesson_id) -- One progress record per lesson per enrollment
);

-- Course Assessments Table
CREATE TABLE course_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES training_courses(id) ON DELETE CASCADE,
    lesson_id UUID REFERENCES course_lessons(id) ON DELETE SET NULL, -- Optional: link to specific lesson
    title VARCHAR(300) NOT NULL,
    description TEXT,
    assessment_type VARCHAR(50) CHECK (assessment_type IN ('quiz', 'assignment', 'project', 'exam')) DEFAULT 'quiz',
    questions JSONB NOT NULL, -- Array of questions with options and correct answers
    total_marks INTEGER DEFAULT 100,
    passing_marks INTEGER DEFAULT 60,
    time_limit_minutes INTEGER, -- NULL for no time limit
    max_attempts INTEGER DEFAULT 3,
    is_mandatory BOOLEAN DEFAULT TRUE,
    assessment_order INTEGER,
    instructions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Assessment Attempts Table
CREATE TABLE assessment_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID REFERENCES course_assessments(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    enrollment_id UUID REFERENCES course_enrollments(id) ON DELETE CASCADE,
    attempt_number INTEGER NOT NULL,
    responses JSONB NOT NULL, -- Student's answers
    score DECIMAL(5,2),
    percentage DECIMAL(5,2),
    is_passed BOOLEAN DEFAULT FALSE,
    time_taken_minutes INTEGER,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    submitted_at TIMESTAMP WITH TIME ZONE,
    auto_graded BOOLEAN DEFAULT TRUE,
    graded_by UUID REFERENCES users(id),
    graded_at TIMESTAMP WITH TIME ZONE,
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(assessment_id, student_id, attempt_number)
);

-- Course Certificates Table
CREATE TABLE course_certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES training_courses(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    enrollment_id UUID REFERENCES course_enrollments(id) ON DELETE CASCADE,
    certificate_number VARCHAR(100) UNIQUE NOT NULL,
    certificate_url TEXT,
    issued_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expiry_date TIMESTAMP WITH TIME ZONE, -- NULL for no expiry
    verification_code VARCHAR(50) UNIQUE,
    is_verified BOOLEAN DEFAULT TRUE,
    template_used VARCHAR(100),
    metadata JSONB, -- Additional certificate data
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(course_id, student_id) -- One certificate per course per student
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Job Fair System Indexes
CREATE INDEX idx_job_fair_events_dates ON job_fair_events(start_date, end_date);
CREATE INDEX idx_job_fair_events_active ON job_fair_events(is_active);
CREATE INDEX idx_job_fair_events_college ON job_fair_events(college_id);
CREATE INDEX idx_event_registrations_event ON event_registrations(event_id);
CREATE INDEX idx_event_registrations_user ON event_registrations(user_id);
CREATE INDEX idx_company_booths_event ON company_booths(event_id);
CREATE INDEX idx_company_booths_company ON company_booths(company_id);
CREATE INDEX idx_booth_visits_booth ON booth_visits(booth_id);
CREATE INDEX idx_booth_visits_visitor ON booth_visits(visitor_id);
CREATE INDEX idx_event_sessions_event ON event_sessions(event_id);
CREATE INDEX idx_event_sessions_time ON event_sessions(start_time, end_time);
CREATE INDEX idx_session_attendees_session ON session_attendees(session_id);
CREATE INDEX idx_session_attendees_user ON session_attendees(user_id);

-- Training System Indexes
CREATE INDEX idx_training_courses_category ON training_courses(category_id);
CREATE INDEX idx_training_courses_published ON training_courses(is_published);
CREATE INDEX idx_training_courses_featured ON training_courses(is_featured);
CREATE INDEX idx_training_courses_difficulty ON training_courses(difficulty_level);
CREATE INDEX idx_course_lessons_course ON course_lessons(course_id);
CREATE INDEX idx_course_lessons_order ON course_lessons(course_id, lesson_order);
CREATE INDEX idx_course_enrollments_course ON course_enrollments(course_id);
CREATE INDEX idx_course_enrollments_student ON course_enrollments(student_id);
CREATE INDEX idx_course_enrollments_status ON course_enrollments(enrollment_status);
CREATE INDEX idx_student_lesson_progress_enrollment ON student_lesson_progress(enrollment_id);
CREATE INDEX idx_student_lesson_progress_lesson ON student_lesson_progress(lesson_id);
CREATE INDEX idx_student_lesson_progress_student ON student_lesson_progress(student_id);
CREATE INDEX idx_course_assessments_course ON course_assessments(course_id);
CREATE INDEX idx_assessment_attempts_assessment ON assessment_attempts(assessment_id);
CREATE INDEX idx_assessment_attempts_student ON assessment_attempts(student_id);
CREATE INDEX idx_course_certificates_course ON course_certificates(course_id);
CREATE INDEX idx_course_certificates_student ON course_certificates(student_id);
CREATE INDEX idx_course_certificates_number ON course_certificates(certificate_number);

-- =====================================================
-- TRIGGERS FOR AUTO-UPDATES
-- =====================================================

-- Update timestamps trigger function (reuse existing if available)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at columns
CREATE TRIGGER update_job_fair_events_updated_at BEFORE UPDATE ON job_fair_events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_event_registrations_updated_at BEFORE UPDATE ON event_registrations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_company_booths_updated_at BEFORE UPDATE ON company_booths
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_event_sessions_updated_at BEFORE UPDATE ON event_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_training_categories_updated_at BEFORE UPDATE ON training_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_training_courses_updated_at BEFORE UPDATE ON training_courses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_course_lessons_updated_at BEFORE UPDATE ON course_lessons
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_course_enrollments_updated_at BEFORE UPDATE ON course_enrollments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_student_lesson_progress_updated_at BEFORE UPDATE ON student_lesson_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_course_assessments_updated_at BEFORE UPDATE ON course_assessments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SAMPLE DATA INSERTS
-- =====================================================

-- Sample Training Categories
INSERT INTO training_categories (name, description, icon, color, display_order) VALUES
('Technical Skills', 'Programming and technical competencies', 'code', '#3B82F6', 1),
('Soft Skills', 'Communication and interpersonal skills', 'users', '#10B981', 2),
('Interview Preparation', 'Interview techniques and strategies', 'microphone', '#F59E0B', 3),
('Career Development', 'Professional growth and career planning', 'trending-up', '#8B5CF6', 4),
('Industry Knowledge', 'Domain-specific knowledge and trends', 'briefcase', '#EF4444', 5);

-- Sample Job Fair Event
INSERT INTO job_fair_events (title, description, event_type, start_date, end_date, registration_start, registration_end, max_participants) VALUES
('Tech Career Fair 2024', 'Annual technology career fair featuring top companies', 'virtual', 
 NOW() + INTERVAL '30 days', NOW() + INTERVAL '32 days', 
 NOW() + INTERVAL '7 days', NOW() + INTERVAL '28 days', 1000);

-- Note: Additional sample data can be added as needed