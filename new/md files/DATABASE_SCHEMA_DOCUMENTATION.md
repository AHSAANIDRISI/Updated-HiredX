# HiredX Database Schema Documentation

## Overview
This document provides a comprehensive overview of the database schema for the HiredX platform, including the core platform tables and the extended video recommendations system.

## Core Platform Schema

### 1. User Management Tables

#### `users` (Base table for all user types)
```sql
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### `students`
```sql
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    student_id VARCHAR(50) UNIQUE,
    college_id UUID REFERENCES colleges(id),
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
```

#### `recruiters`
```sql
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
```

#### `tpos` (Training and Placement Officers)
```sql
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
```

### 2. Organization Tables

#### `colleges`
```sql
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
```

#### `companies`
```sql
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
```

### 3. Job Management Tables

#### `jobs`
```sql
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
```

#### `applications`
```sql
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID REFERENCES jobs(id),
    student_id UUID REFERENCES students(id),
    resume_id UUID REFERENCES resumes(id),
    cover_letter TEXT,
    status VARCHAR(50) DEFAULT 'applied' CHECK (status IN ('applied', 'screening', 'interview', 'selected', 'rejected', 'withdrawn')),
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(job_id, student_id)
);
```

### 4. Resume and Assessment Tables

#### `resumes`
```sql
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
```

#### `mock_interviews`
```sql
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
```

## Video Recommendations Schema Extension

### 1. Video Content Management

#### `video_categories`
```sql
CREATE TABLE video_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50), -- Icon name for UI
    color VARCHAR(20), -- Color code for UI
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### `videos`
```sql
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    youtube_id VARCHAR(50) UNIQUE, -- YouTube video ID
    title VARCHAR(500) NOT NULL,
    description TEXT,
    channel_name VARCHAR(200),
    channel_id VARCHAR(100),
    thumbnail_url TEXT,
    duration VARCHAR(20), -- Format: "PT10M30S" or "10:30"
    view_count BIGINT,
    like_count INTEGER,
    published_at TIMESTAMP WITH TIME ZONE,
    tags TEXT[], -- Array of tags/keywords
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
    category_id UUID REFERENCES video_categories(id),
    language VARCHAR(10) DEFAULT 'en',
    quality_score INTEGER CHECK (quality_score BETWEEN 0 AND 100),
    is_verified BOOLEAN DEFAULT FALSE, -- Manually verified content
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. User Learning Tracking

#### `user_video_interactions`
```sql
CREATE TABLE user_video_interactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
    interaction_type VARCHAR(50) CHECK (interaction_type IN ('view', 'like', 'bookmark', 'complete', 'skip')),
    watch_duration INTEGER, -- Seconds watched
    total_duration INTEGER, -- Total video duration in seconds
    completion_percentage DECIMAL(5,2), -- Calculated field
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    notes TEXT, -- User's personal notes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, video_id, interaction_type)
);
```

#### `user_skill_assessments`
```sql
CREATE TABLE user_skill_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    skill_name VARCHAR(100) NOT NULL,
    proficiency_level VARCHAR(20) CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    self_assessed BOOLEAN DEFAULT TRUE,
    assessment_score INTEGER CHECK (assessment_score BETWEEN 0 AND 100),
    assessment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    videos_watched INTEGER DEFAULT 0,
    practice_hours DECIMAL(6,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, skill_name)
);
```

### 3. Learning Paths System

#### `learning_paths`
```sql
CREATE TABLE learning_paths (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    skill_focus TEXT[], -- Array of skills this path covers
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
    estimated_hours INTEGER, -- Estimated completion time
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### `learning_path_videos`
```sql
CREATE TABLE learning_path_videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    learning_path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
    video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
    sequence_order INTEGER NOT NULL,
    is_required BOOLEAN DEFAULT TRUE,
    estimated_minutes INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(learning_path_id, video_id),
    UNIQUE(learning_path_id, sequence_order)
);
```

#### `user_learning_progress`
```sql
CREATE TABLE user_learning_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    learning_path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
    current_video_id UUID REFERENCES videos(id),
    videos_completed INTEGER DEFAULT 0,
    total_videos INTEGER,
    completion_percentage DECIMAL(5,2) DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, learning_path_id)
);
```

### 4. Caching and Analytics

#### `video_recommendations_cache`
```sql
CREATE TABLE video_recommendations_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    search_query VARCHAR(500),
    skill_tags TEXT[], -- Array of skills used for recommendation
    recommended_videos JSONB, -- Cached video data
    relevance_scores JSONB, -- Scores for each video
    cache_expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### `video_search_analytics`
```sql
CREATE TABLE video_search_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    search_query VARCHAR(500),
    results_count INTEGER,
    clicked_video_id UUID REFERENCES videos(id),
    click_position INTEGER, -- Position of clicked video in results
    session_id VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Key Features

### 1. Dynamic Video Recommendations
- **YouTube API Integration**: Fetches real-time video content based on user skills and search queries
- **Intelligent Caching**: Reduces API calls and improves performance
- **Personalized Scoring**: Videos are ranked based on user profile and learning history

### 2. Learning Progress Tracking
- **Watch Time Analytics**: Tracks how much of each video users watch
- **Completion Rates**: Automatically calculates completion percentages
- **Skill Assessment**: Links video consumption to skill development

### 3. Structured Learning Paths
- **Curated Content**: Organized sequences of videos for specific skills
- **Progress Tracking**: Monitor advancement through learning paths
- **Flexible Structure**: Required and optional content within paths

### 4. User Engagement Features
- **Bookmarking**: Save videos for later viewing
- **Rating System**: User feedback on video quality
- **Personal Notes**: Attach notes to videos for reference

### 5. Analytics and Insights
- **Search Analytics**: Track what users are searching for
- **Popular Content**: Identify trending videos and topics
- **User Statistics**: Comprehensive learning analytics

## Database Views

### `user_video_stats`
Provides comprehensive statistics for each user's video consumption:
```sql
CREATE VIEW user_video_stats AS
SELECT 
    u.id as user_id,
    u.first_name,
    u.last_name,
    COUNT(DISTINCT uvi.video_id) as videos_watched,
    COUNT(DISTINCT CASE WHEN uvi.completion_percentage >= 80 THEN uvi.video_id END) as videos_completed,
    AVG(uvi.completion_percentage) as avg_completion_rate,
    SUM(uvi.watch_duration) as total_watch_time_seconds,
    COUNT(DISTINCT CASE WHEN uvi.interaction_type = 'bookmark' THEN uvi.video_id END) as bookmarked_videos
FROM users u
LEFT JOIN user_video_interactions uvi ON u.id = uvi.user_id
GROUP BY u.id, u.first_name, u.last_name;
```

### `popular_videos`
Identifies trending and high-quality video content:
```sql
CREATE VIEW popular_videos AS
SELECT 
    v.id,
    v.youtube_id,
    v.title,
    v.channel_name,
    v.difficulty_level,
    vc.name as category_name,
    COUNT(DISTINCT uvi.user_id) as unique_viewers,
    AVG(uvi.completion_percentage) as avg_completion_rate,
    AVG(uvi.rating) as avg_rating,
    COUNT(DISTINCT CASE WHEN uvi.interaction_type = 'like' THEN uvi.user_id END) as likes_count,
    COUNT(DISTINCT CASE WHEN uvi.interaction_type = 'bookmark' THEN uvi.user_id END) as bookmarks_count
FROM videos v
LEFT JOIN video_categories vc ON v.category_id = vc.id
LEFT JOIN user_video_interactions uvi ON v.id = uvi.video_id
WHERE v.is_active = true
GROUP BY v.id, v.youtube_id, v.title, v.channel_name, v.difficulty_level, vc.name
ORDER BY unique_viewers DESC, avg_rating DESC;
```

## Performance Optimizations

### Indexes
- **Video Content**: Optimized for YouTube ID, category, difficulty, and tag searches
- **User Interactions**: Fast lookups by user, video, and interaction type
- **Learning Progress**: Efficient queries for user progress tracking
- **Cache Management**: Quick expiration and cleanup of cached recommendations

### Triggers
- **Auto-updating timestamps**: All tables have automatic `updated_at` triggers
- **Completion percentage calculation**: Automatically computed from watch duration
- **Cache cleanup**: Automated removal of expired recommendation cache

## Security Features

### Row Level Security (RLS)
- Users can only access their own data
- Role-based access control for different user types
- Secure handling of sensitive information

### Data Validation
- Check constraints on critical fields
- Unique constraints to prevent duplicates
- Foreign key relationships maintain data integrity

## Usage Examples

### 1. Get User's Video Recommendations
```sql
SELECT v.*, uvi.completion_percentage, uvi.rating
FROM videos v
LEFT JOIN user_video_interactions uvi ON v.id = uvi.video_id AND uvi.user_id = $1
WHERE v.tags && $2 -- $2 is array of user's skills
ORDER BY v.quality_score DESC, v.view_count DESC
LIMIT 10;
```

### 2. Track Video Interaction
```sql
INSERT INTO user_video_interactions (user_id, video_id, interaction_type, watch_duration, total_duration)
VALUES ($1, $2, 'view', $3, $4)
ON CONFLICT (user_id, video_id, interaction_type) 
DO UPDATE SET 
    watch_duration = GREATEST(user_video_interactions.watch_duration, EXCLUDED.watch_duration),
    updated_at = NOW();
```

### 3. Get Learning Path Progress
```sql
SELECT 
    lp.name,
    ulp.completion_percentage,
    ulp.videos_completed,
    ulp.total_videos,
    ulp.last_accessed_at
FROM user_learning_progress ulp
JOIN learning_paths lp ON ulp.learning_path_id = lp.id
WHERE ulp.user_id = $1
ORDER BY ulp.last_accessed_at DESC;
```

This schema provides a robust foundation for storing and managing video recommendations, user learning progress, and analytics data in your Supabase database.