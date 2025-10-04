-- Video Recommendations and Learning Data Schema
-- Extension to the existing HiredX database for dynamic video recommendations

-- Video categories table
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

-- Video content table (for caching YouTube videos and custom content)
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

-- User video interactions table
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

-- Learning paths table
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

-- Learning path videos (junction table)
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

-- User learning progress table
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

-- Video recommendations cache table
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

-- User skill assessments table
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

-- Video search analytics table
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

-- Create indexes for better performance
CREATE INDEX idx_videos_youtube_id ON videos(youtube_id);
CREATE INDEX idx_videos_category ON videos(category_id);
CREATE INDEX idx_videos_difficulty ON videos(difficulty_level);
CREATE INDEX idx_videos_tags ON videos USING GIN(tags);
CREATE INDEX idx_videos_published ON videos(published_at);
CREATE INDEX idx_videos_quality ON videos(quality_score);

CREATE INDEX idx_user_interactions_user ON user_video_interactions(user_id);
CREATE INDEX idx_user_interactions_video ON user_video_interactions(video_id);
CREATE INDEX idx_user_interactions_type ON user_video_interactions(interaction_type);

CREATE INDEX idx_learning_progress_user ON user_learning_progress(user_id);
CREATE INDEX idx_learning_progress_path ON user_learning_progress(learning_path_id);

CREATE INDEX idx_recommendations_cache_user ON video_recommendations_cache(user_id);
CREATE INDEX idx_recommendations_cache_expires ON video_recommendations_cache(cache_expires_at);

CREATE INDEX idx_skill_assessments_user ON user_skill_assessments(user_id);
CREATE INDEX idx_skill_assessments_skill ON user_skill_assessments(skill_name);

CREATE INDEX idx_search_analytics_user ON video_search_analytics(user_id);
CREATE INDEX idx_search_analytics_query ON video_search_analytics(search_query);

-- Add updated_at triggers
CREATE TRIGGER update_video_categories_updated_at BEFORE UPDATE ON video_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_videos_updated_at BEFORE UPDATE ON videos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_video_interactions_updated_at BEFORE UPDATE ON user_video_interactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_paths_updated_at BEFORE UPDATE ON learning_paths
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_learning_progress_updated_at BEFORE UPDATE ON user_learning_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_skill_assessments_updated_at BEFORE UPDATE ON user_skill_assessments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample video categories
INSERT INTO video_categories (name, description, icon, color) VALUES
('Programming Languages', 'Videos about programming languages like JavaScript, Python, Java', 'code', '#3B82F6'),
('Web Development', 'Frontend and backend web development tutorials', 'globe', '#10B981'),
('Data Science', 'Machine learning, AI, and data analysis content', 'chart-bar', '#8B5CF6'),
('Mobile Development', 'iOS, Android, and cross-platform mobile development', 'device-mobile', '#F59E0B'),
('DevOps & Cloud', 'DevOps practices, cloud platforms, and deployment', 'cloud', '#EF4444'),
('Database & Backend', 'Database design, backend architecture, and APIs', 'database', '#6366F1'),
('UI/UX Design', 'User interface and user experience design', 'palette', '#EC4899'),
('Career Development', 'Interview preparation, career advice, and soft skills', 'briefcase', '#14B8A6'),
('Algorithms & Data Structures', 'Computer science fundamentals', 'cpu', '#F97316'),
('Cybersecurity', 'Security practices and ethical hacking', 'shield', '#DC2626');

-- Insert sample learning paths
INSERT INTO learning_paths (name, description, skill_focus, difficulty_level, estimated_hours, is_featured) VALUES
('Full Stack JavaScript Developer', 'Complete path to become a full-stack JavaScript developer', ARRAY['JavaScript', 'React', 'Node.js', 'MongoDB'], 'intermediate', 120, true),
('Python for Data Science', 'Learn Python programming for data analysis and machine learning', ARRAY['Python', 'Pandas', 'NumPy', 'Machine Learning'], 'beginner', 80, true),
('React Frontend Mastery', 'Master React.js for modern frontend development', ARRAY['React', 'JavaScript', 'CSS', 'Redux'], 'intermediate', 60, false),
('DevOps Engineer Path', 'Complete DevOps learning path with cloud technologies', ARRAY['Docker', 'Kubernetes', 'AWS', 'CI/CD'], 'advanced', 100, true),
('Mobile App Development', 'Build mobile apps with React Native and Flutter', ARRAY['React Native', 'Flutter', 'Mobile Development'], 'intermediate', 90, false);

-- Function to update completion percentage
CREATE OR REPLACE FUNCTION update_completion_percentage()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.watch_duration IS NOT NULL AND NEW.total_duration IS NOT NULL AND NEW.total_duration > 0 THEN
        NEW.completion_percentage = (NEW.watch_duration::DECIMAL / NEW.total_duration::DECIMAL) * 100;
        IF NEW.completion_percentage > 100 THEN
            NEW.completion_percentage = 100;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically calculate completion percentage
CREATE TRIGGER calculate_completion_percentage 
    BEFORE INSERT OR UPDATE ON user_video_interactions
    FOR EACH ROW EXECUTE FUNCTION update_completion_percentage();

-- Function to clean expired cache entries
CREATE OR REPLACE FUNCTION clean_expired_cache()
RETURNS void AS $$
BEGIN
    DELETE FROM video_recommendations_cache 
    WHERE cache_expires_at < NOW();
END;
$$ language 'plpgsql';

-- View for user video statistics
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

-- View for popular videos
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