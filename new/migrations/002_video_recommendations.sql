-- Video Recommendations System Migration
-- This migration adds video recommendation functionality to the existing HiredX platform

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Video Categories Table
CREATE TABLE video_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50), -- Icon name for UI (e.g., 'code', 'database', 'design')
    color VARCHAR(20), -- Color code for UI (e.g., '#3B82F6')
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Videos Table (Cache for YouTube videos)
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    youtube_id VARCHAR(50) UNIQUE NOT NULL, -- YouTube video ID
    title VARCHAR(500) NOT NULL,
    description TEXT,
    channel_name VARCHAR(200),
    channel_id VARCHAR(100),
    thumbnail_url TEXT,
    duration VARCHAR(20), -- Format: "PT10M30S" or "10:30"
    view_count BIGINT DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    published_at TIMESTAMP WITH TIME ZONE,
    tags TEXT[], -- Array of tags/keywords
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
    category_id UUID REFERENCES video_categories(id),
    language VARCHAR(10) DEFAULT 'en',
    quality_score INTEGER CHECK (quality_score BETWEEN 0 AND 100) DEFAULT 50,
    is_verified BOOLEAN DEFAULT FALSE, -- Manually verified content
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. User Video Interactions Table
CREATE TABLE user_video_interactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
    interaction_type VARCHAR(50) CHECK (interaction_type IN ('view', 'like', 'bookmark', 'complete', 'skip')) NOT NULL,
    watch_duration INTEGER DEFAULT 0, -- Seconds watched
    total_duration INTEGER DEFAULT 0, -- Total video duration in seconds
    completion_percentage DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE 
            WHEN total_duration > 0 THEN (watch_duration::DECIMAL / total_duration::DECIMAL) * 100
            ELSE 0
        END
    ) STORED,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    notes TEXT, -- User's personal notes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, video_id, interaction_type)
);

-- 4. Learning Paths Table
CREATE TABLE learning_paths (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    skill_focus TEXT[], -- Array of skills this path covers
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
    estimated_hours INTEGER DEFAULT 0, -- Estimated completion time
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Learning Path Videos Junction Table
CREATE TABLE learning_path_videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    learning_path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
    video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
    sequence_order INTEGER NOT NULL,
    is_required BOOLEAN DEFAULT TRUE,
    estimated_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(learning_path_id, video_id),
    UNIQUE(learning_path_id, sequence_order)
);

-- 6. User Learning Progress Table
CREATE TABLE user_learning_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    learning_path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
    current_video_id UUID REFERENCES videos(id),
    videos_completed INTEGER DEFAULT 0,
    total_videos INTEGER DEFAULT 0,
    completion_percentage DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE 
            WHEN total_videos > 0 THEN (videos_completed::DECIMAL / total_videos::DECIMAL) * 100
            ELSE 0
        END
    ) STORED,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, learning_path_id)
);

-- 7. Video Recommendations Cache Table
CREATE TABLE video_recommendations_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    search_query VARCHAR(500),
    skill_tags TEXT[], -- Array of skills used for recommendation
    recommended_videos JSONB, -- Cached video data from YouTube API
    relevance_scores JSONB, -- Scores for each video
    cache_expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '1 hour'),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. User Skill Assessments Table
CREATE TABLE user_skill_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    skill_name VARCHAR(100) NOT NULL,
    proficiency_level VARCHAR(20) CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced', 'expert')) DEFAULT 'beginner',
    self_assessed BOOLEAN DEFAULT TRUE,
    assessment_score INTEGER CHECK (assessment_score BETWEEN 0 AND 100),
    assessment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    videos_watched INTEGER DEFAULT 0,
    practice_hours DECIMAL(6,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, skill_name)
);

-- 9. Video Search Analytics Table
CREATE TABLE video_search_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    search_query VARCHAR(500),
    results_count INTEGER DEFAULT 0,
    clicked_video_id UUID REFERENCES videos(id),
    click_position INTEGER, -- Position of clicked video in results
    session_id VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Indexes for Performance
CREATE INDEX idx_videos_youtube_id ON videos(youtube_id);
CREATE INDEX idx_videos_category_difficulty ON videos(category_id, difficulty_level);
CREATE INDEX idx_videos_tags ON videos USING GIN(tags);
CREATE INDEX idx_videos_quality_score ON videos(quality_score DESC);
CREATE INDEX idx_videos_published_at ON videos(published_at DESC);

CREATE INDEX idx_user_video_interactions_user_id ON user_video_interactions(user_id);
CREATE INDEX idx_user_video_interactions_video_id ON user_video_interactions(video_id);
CREATE INDEX idx_user_video_interactions_type ON user_video_interactions(interaction_type);
CREATE INDEX idx_user_video_interactions_completion ON user_video_interactions(completion_percentage DESC);

CREATE INDEX idx_learning_path_videos_path_order ON learning_path_videos(learning_path_id, sequence_order);
CREATE INDEX idx_user_learning_progress_user_id ON user_learning_progress(user_id);
CREATE INDEX idx_user_learning_progress_completion ON user_learning_progress(completion_percentage DESC);

CREATE INDEX idx_video_cache_user_expires ON video_recommendations_cache(user_id, cache_expires_at);
CREATE INDEX idx_video_cache_skills ON video_recommendations_cache USING GIN(skill_tags);

CREATE INDEX idx_skill_assessments_user_skill ON user_skill_assessments(user_id, skill_name);
CREATE INDEX idx_search_analytics_user_query ON video_search_analytics(user_id, search_query);

-- Create Updated At Triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to all tables with updated_at columns
CREATE TRIGGER update_video_categories_updated_at BEFORE UPDATE ON video_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_videos_updated_at BEFORE UPDATE ON videos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_video_interactions_updated_at BEFORE UPDATE ON user_video_interactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_learning_paths_updated_at BEFORE UPDATE ON learning_paths FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_learning_progress_updated_at BEFORE UPDATE ON user_learning_progress FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_skill_assessments_updated_at BEFORE UPDATE ON user_skill_assessments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create Views for Common Queries

-- User Video Statistics View
CREATE VIEW user_video_stats AS
SELECT 
    u.id as user_id,
    u.first_name,
    u.last_name,
    COUNT(DISTINCT uvi.video_id) as videos_watched,
    COUNT(DISTINCT CASE WHEN uvi.completion_percentage >= 80 THEN uvi.video_id END) as videos_completed,
    COALESCE(AVG(uvi.completion_percentage), 0) as avg_completion_rate,
    COALESCE(SUM(uvi.watch_duration), 0) as total_watch_time_seconds,
    COUNT(DISTINCT CASE WHEN uvi.interaction_type = 'bookmark' THEN uvi.video_id END) as bookmarked_videos,
    COUNT(DISTINCT CASE WHEN uvi.interaction_type = 'like' THEN uvi.video_id END) as liked_videos
FROM users u
LEFT JOIN user_video_interactions uvi ON u.id = uvi.user_id
GROUP BY u.id, u.first_name, u.last_name;

-- Popular Videos View
CREATE VIEW popular_videos AS
SELECT 
    v.id,
    v.youtube_id,
    v.title,
    v.channel_name,
    v.difficulty_level,
    v.quality_score,
    vc.name as category_name,
    COUNT(DISTINCT uvi.user_id) as unique_viewers,
    COALESCE(AVG(uvi.completion_percentage), 0) as avg_completion_rate,
    COALESCE(AVG(uvi.rating), 0) as avg_rating,
    COUNT(DISTINCT CASE WHEN uvi.interaction_type = 'like' THEN uvi.user_id END) as likes_count,
    COUNT(DISTINCT CASE WHEN uvi.interaction_type = 'bookmark' THEN uvi.user_id END) as bookmarks_count,
    v.view_count,
    v.published_at
FROM videos v
LEFT JOIN video_categories vc ON v.category_id = vc.id
LEFT JOIN user_video_interactions uvi ON v.id = uvi.video_id
WHERE v.is_active = true
GROUP BY v.id, v.youtube_id, v.title, v.channel_name, v.difficulty_level, v.quality_score, vc.name, v.view_count, v.published_at
ORDER BY unique_viewers DESC, avg_rating DESC, v.quality_score DESC;

-- Insert Sample Video Categories
INSERT INTO video_categories (name, description, icon, color) VALUES
('Programming Languages', 'Videos about programming languages like Python, JavaScript, Java, etc.', 'code', '#3B82F6'),
('Web Development', 'Frontend and backend web development tutorials', 'globe', '#10B981'),
('Data Science', 'Data analysis, machine learning, and AI tutorials', 'chart-bar', '#8B5CF6'),
('Mobile Development', 'iOS, Android, and cross-platform mobile development', 'device-mobile', '#F59E0B'),
('DevOps', 'CI/CD, containerization, cloud platforms, and deployment', 'server', '#EF4444'),
('Database', 'SQL, NoSQL, database design and optimization', 'database', '#06B6D4'),
('System Design', 'Architecture, scalability, and system design concepts', 'puzzle', '#84CC16'),
('Interview Preparation', 'Coding interviews, behavioral questions, and career advice', 'academic-cap', '#EC4899'),
('Soft Skills', 'Communication, leadership, and professional development', 'users', '#6366F1'),
('Tools & Technologies', 'IDEs, frameworks, libraries, and development tools', 'wrench', '#F97316');

-- Insert Sample Learning Paths
INSERT INTO learning_paths (name, description, skill_focus, difficulty_level, estimated_hours, is_featured) VALUES
('Full Stack Web Development', 'Complete path from frontend to backend development', ARRAY['JavaScript', 'React', 'Node.js', 'Database'], 'beginner', 120, true),
('Data Science Fundamentals', 'Introduction to data science and machine learning', ARRAY['Python', 'Data Analysis', 'Machine Learning'], 'beginner', 80, true),
('Mobile App Development', 'Build mobile apps for iOS and Android', ARRAY['React Native', 'Flutter', 'Mobile Development'], 'intermediate', 100, false),
('DevOps Engineering', 'Learn modern DevOps practices and tools', ARRAY['Docker', 'Kubernetes', 'CI/CD', 'Cloud'], 'advanced', 90, true),
('System Design Interview Prep', 'Prepare for system design interviews', ARRAY['System Design', 'Scalability', 'Architecture'], 'advanced', 60, true);

-- Function to clean expired cache entries
CREATE OR REPLACE FUNCTION clean_expired_cache()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM video_recommendations_cache 
    WHERE cache_expires_at < NOW();
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Function to get user's recommended videos based on skills
CREATE OR REPLACE FUNCTION get_user_video_recommendations(
    p_user_id UUID,
    p_limit INTEGER DEFAULT 10
)
RETURNS TABLE(
    video_id UUID,
    youtube_id VARCHAR,
    title VARCHAR,
    channel_name VARCHAR,
    thumbnail_url TEXT,
    duration VARCHAR,
    difficulty_level VARCHAR,
    quality_score INTEGER,
    relevance_score DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        v.id,
        v.youtube_id,
        v.title,
        v.channel_name,
        v.thumbnail_url,
        v.duration,
        v.difficulty_level,
        v.quality_score,
        -- Calculate relevance score based on user's skills and video tags
        CASE 
            WHEN s.skills IS NOT NULL AND v.tags IS NOT NULL THEN
                (array_length(s.skills & v.tags, 1)::DECIMAL / GREATEST(array_length(s.skills, 1), 1)) * 100
            ELSE 0
        END as relevance_score
    FROM videos v
    CROSS JOIN (
        SELECT skills 
        FROM students 
        WHERE user_id = p_user_id
        UNION ALL
        SELECT ARRAY[skill_name] 
        FROM user_skill_assessments 
        WHERE user_id = p_user_id
    ) s
    LEFT JOIN user_video_interactions uvi ON v.id = uvi.video_id AND uvi.user_id = p_user_id
    WHERE v.is_active = true
    AND (uvi.id IS NULL OR uvi.interaction_type != 'skip') -- Exclude skipped videos
    ORDER BY 
        relevance_score DESC,
        v.quality_score DESC,
        v.view_count DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Note: Authentication and RLS policies removed for simplified access

COMMIT;

-- Success message
SELECT 'Video recommendations schema migration completed successfully!' as message;