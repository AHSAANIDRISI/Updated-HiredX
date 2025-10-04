-- Placement Resources System Migration
-- This migration adds placement resources functionality to the existing HiredX platform

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Resource Categories Table
CREATE TABLE resource_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50), -- Icon name for UI (e.g., 'book', 'file-text', 'video')
    color VARCHAR(20), -- Color code for UI (e.g., '#3B82F6')
    parent_category_id UUID REFERENCES resource_categories(id), -- For subcategories
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Resource Types Table
CREATE TABLE resource_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL, -- 'pdf', 'video', 'article', 'quiz', 'template', 'checklist'
    description TEXT,
    file_extensions TEXT[], -- Allowed file extensions for this type
    max_file_size_mb INTEGER DEFAULT 50,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Placement Resources Table
CREATE TABLE placement_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(300) NOT NULL,
    description TEXT,
    content TEXT, -- For text-based resources
    file_url TEXT, -- URL to uploaded file (PDF, video, etc.)
    file_name VARCHAR(255),
    file_size_bytes BIGINT DEFAULT 0,
    thumbnail_url TEXT,
    external_url TEXT, -- For external links
    category_id UUID REFERENCES resource_categories(id),
    resource_type_id UUID REFERENCES resource_types(id),
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
    estimated_read_time INTEGER DEFAULT 0, -- Minutes
    tags TEXT[], -- Array of tags for search and filtering
    author_name VARCHAR(200),
    author_email VARCHAR(255),
    source_organization VARCHAR(200),
    publication_date DATE,
    last_updated_date DATE,
    version VARCHAR(20) DEFAULT '1.0',
    language VARCHAR(10) DEFAULT 'en',
    is_featured BOOLEAN DEFAULT FALSE,
    is_premium BOOLEAN DEFAULT FALSE,
    download_count INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    rating_average DECIMAL(3,2) DEFAULT 0.00,
    rating_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. User Resource Interactions Table
CREATE TABLE user_resource_interactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES placement_resources(id) ON DELETE CASCADE,
    interaction_type VARCHAR(50) CHECK (interaction_type IN ('view', 'download', 'bookmark', 'like', 'share', 'complete', 'rate')) NOT NULL,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    notes TEXT, -- User's personal notes
    progress_percentage DECIMAL(5,2) DEFAULT 0, -- For tracking reading/completion progress
    time_spent_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, resource_id, interaction_type)
);

-- 5. Resource Collections Table (Study Plans, Curated Lists)
CREATE TABLE resource_collections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    collection_type VARCHAR(50) CHECK (collection_type IN ('study_plan', 'curated_list', 'company_specific', 'role_specific')) DEFAULT 'curated_list',
    target_audience TEXT[], -- Array of target roles/levels
    estimated_completion_hours INTEGER DEFAULT 0,
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
    is_featured BOOLEAN DEFAULT FALSE,
    is_public BOOLEAN DEFAULT TRUE,
    thumbnail_url TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Collection Resources Junction Table
CREATE TABLE collection_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collection_id UUID REFERENCES resource_collections(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES placement_resources(id) ON DELETE CASCADE,
    sequence_order INTEGER NOT NULL,
    is_required BOOLEAN DEFAULT TRUE,
    estimated_time_minutes INTEGER DEFAULT 0,
    notes TEXT, -- Collection-specific notes for this resource
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(collection_id, resource_id),
    UNIQUE(collection_id, sequence_order)
);

-- 7. User Collection Progress Table
CREATE TABLE user_collection_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    collection_id UUID REFERENCES resource_collections(id) ON DELETE CASCADE,
    current_resource_id UUID REFERENCES placement_resources(id),
    resources_completed INTEGER DEFAULT 0,
    total_resources INTEGER DEFAULT 0,
    completion_percentage DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE 
            WHEN total_resources > 0 THEN (resources_completed::DECIMAL / total_resources::DECIMAL) * 100
            ELSE 0
        END
    ) STORED,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, collection_id)
);

-- 8. Resource Comments Table
CREATE TABLE resource_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resource_id UUID REFERENCES placement_resources(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    parent_comment_id UUID REFERENCES resource_comments(id), -- For nested comments
    content TEXT NOT NULL,
    is_helpful_count INTEGER DEFAULT 0,
    is_flagged BOOLEAN DEFAULT FALSE,
    is_approved BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. Resource Downloads Log Table
CREATE TABLE resource_downloads_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resource_id UUID REFERENCES placement_resources(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    download_ip VARCHAR(45),
    user_agent TEXT,
    download_source VARCHAR(100), -- 'web', 'mobile_app', 'api'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. Resource Search Analytics Table
CREATE TABLE resource_search_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    search_query VARCHAR(500),
    search_filters JSONB, -- Store filter criteria as JSON
    results_count INTEGER DEFAULT 0,
    clicked_resource_id UUID REFERENCES placement_resources(id),
    click_position INTEGER, -- Position of clicked resource in results
    session_id VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. Company Placement Resources Table
CREATE TABLE company_placement_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES placement_resources(id) ON DELETE CASCADE,
    resource_category VARCHAR(100), -- 'interview_questions', 'coding_problems', 'company_info', 'salary_info'
    is_verified BOOLEAN DEFAULT FALSE,
    verification_date TIMESTAMP WITH TIME ZONE,
    verified_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Indexes for Performance
CREATE INDEX idx_resource_categories_parent ON resource_categories(parent_category_id);
CREATE INDEX idx_resource_categories_active ON resource_categories(is_active, display_order);

CREATE INDEX idx_placement_resources_category ON placement_resources(category_id);
CREATE INDEX idx_placement_resources_type ON placement_resources(resource_type_id);
CREATE INDEX idx_placement_resources_tags ON placement_resources USING GIN(tags);
CREATE INDEX idx_placement_resources_difficulty ON placement_resources(difficulty_level);
CREATE INDEX idx_placement_resources_featured ON placement_resources(is_featured, created_at DESC);
CREATE INDEX idx_placement_resources_rating ON placement_resources(rating_average DESC, rating_count DESC);
CREATE INDEX idx_placement_resources_active ON placement_resources(is_active, created_at DESC);
CREATE INDEX idx_placement_resources_author ON placement_resources(created_by);

CREATE INDEX idx_user_resource_interactions_user ON user_resource_interactions(user_id);
CREATE INDEX idx_user_resource_interactions_resource ON user_resource_interactions(resource_id);
CREATE INDEX idx_user_resource_interactions_type ON user_resource_interactions(interaction_type);
CREATE INDEX idx_user_resource_interactions_rating ON user_resource_interactions(rating DESC);

CREATE INDEX idx_collection_resources_collection_order ON collection_resources(collection_id, sequence_order);
CREATE INDEX idx_user_collection_progress_user ON user_collection_progress(user_id);
CREATE INDEX idx_user_collection_progress_completion ON user_collection_progress(completion_percentage DESC);

CREATE INDEX idx_resource_comments_resource ON resource_comments(resource_id, created_at DESC);
CREATE INDEX idx_resource_comments_user ON resource_comments(user_id);
CREATE INDEX idx_resource_comments_parent ON resource_comments(parent_comment_id);

CREATE INDEX idx_resource_downloads_resource ON resource_downloads_log(resource_id, created_at DESC);
CREATE INDEX idx_resource_downloads_user ON resource_downloads_log(user_id);

CREATE INDEX idx_resource_search_user_query ON resource_search_analytics(user_id, search_query);
CREATE INDEX idx_resource_search_filters ON resource_search_analytics USING GIN(search_filters);

CREATE INDEX idx_company_resources_company ON company_placement_resources(company_id);
CREATE INDEX idx_company_resources_category ON company_placement_resources(resource_category);

-- Create Updated At Triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to all tables with updated_at columns
CREATE TRIGGER update_resource_categories_updated_at BEFORE UPDATE ON resource_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_placement_resources_updated_at BEFORE UPDATE ON placement_resources FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_resource_interactions_updated_at BEFORE UPDATE ON user_resource_interactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_resource_collections_updated_at BEFORE UPDATE ON resource_collections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_collection_progress_updated_at BEFORE UPDATE ON user_collection_progress FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_resource_comments_updated_at BEFORE UPDATE ON resource_comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create Views for Common Queries

-- Popular Resources View
CREATE VIEW popular_placement_resources AS
SELECT 
    pr.id,
    pr.title,
    pr.description,
    pr.file_url,
    pr.thumbnail_url,
    pr.difficulty_level,
    pr.estimated_read_time,
    pr.tags,
    pr.rating_average,
    pr.rating_count,
    rc.name as category_name,
    rt.name as resource_type,
    COUNT(DISTINCT uri.user_id) as unique_users,
    COUNT(DISTINCT CASE WHEN uri.interaction_type = 'download' THEN uri.user_id END) as download_count,
    COUNT(DISTINCT CASE WHEN uri.interaction_type = 'bookmark' THEN uri.user_id END) as bookmark_count,
    COUNT(DISTINCT CASE WHEN uri.interaction_type = 'like' THEN uri.user_id END) as like_count,
    pr.view_count,
    pr.created_at
FROM placement_resources pr
LEFT JOIN resource_categories rc ON pr.category_id = rc.id
LEFT JOIN resource_types rt ON pr.resource_type_id = rt.id
LEFT JOIN user_resource_interactions uri ON pr.id = uri.resource_id
WHERE pr.is_active = true
GROUP BY pr.id, pr.title, pr.description, pr.file_url, pr.thumbnail_url, pr.difficulty_level, 
         pr.estimated_read_time, pr.tags, pr.rating_average, pr.rating_count, rc.name, rt.name, 
         pr.view_count, pr.created_at
ORDER BY pr.rating_average DESC, unique_users DESC, pr.view_count DESC;

-- User Resource Statistics View
CREATE VIEW user_resource_stats AS
SELECT 
    u.id as user_id,
    u.first_name,
    u.last_name,
    COUNT(DISTINCT uri.resource_id) as resources_accessed,
    COUNT(DISTINCT CASE WHEN uri.interaction_type = 'download' THEN uri.resource_id END) as resources_downloaded,
    COUNT(DISTINCT CASE WHEN uri.interaction_type = 'bookmark' THEN uri.resource_id END) as resources_bookmarked,
    COUNT(DISTINCT CASE WHEN uri.interaction_type = 'complete' THEN uri.resource_id END) as resources_completed,
    COALESCE(AVG(uri.time_spent_minutes), 0) as avg_time_spent_minutes,
    COALESCE(SUM(uri.time_spent_minutes), 0) as total_time_spent_minutes,
    COUNT(DISTINCT ucp.collection_id) as collections_started,
    COUNT(DISTINCT CASE WHEN ucp.completion_percentage = 100 THEN ucp.collection_id END) as collections_completed
FROM users u
LEFT JOIN user_resource_interactions uri ON u.id = uri.user_id
LEFT JOIN user_collection_progress ucp ON u.id = ucp.user_id
GROUP BY u.id, u.first_name, u.last_name;

-- Insert Sample Resource Categories
INSERT INTO resource_categories (name, description, icon, color, display_order) VALUES
('Interview Preparation', 'Resources for technical and behavioral interview preparation', 'user-check', '#3B82F6', 1),
('Resume & CV', 'Templates, guides, and tips for creating effective resumes', 'document-text', '#10B981', 2),
('Coding Practice', 'Programming problems, algorithms, and coding challenges', 'code', '#8B5CF6', 3),
('Company Research', 'Information about companies, culture, and hiring processes', 'building-office', '#F59E0B', 4),
('Salary Negotiation', 'Guides and resources for salary negotiation and compensation', 'currency-dollar', '#EF4444', 5),
('Soft Skills', 'Communication, leadership, and professional development', 'academic-cap', '#06B6D4', 6),
('Industry Insights', 'Market trends, industry reports, and career guidance', 'chart-bar', '#84CC16', 7),
('Networking', 'Tips and strategies for professional networking', 'users', '#EC4899', 8),
('Career Planning', 'Long-term career development and planning resources', 'map', '#6366F1', 9),
('Placement Statistics', 'Data and analytics about placement trends and outcomes', 'presentation-chart-line', '#F97316', 10);

-- Insert Sample Resource Types
INSERT INTO resource_types (name, description, file_extensions, max_file_size_mb) VALUES
('PDF Document', 'Portable Document Format files', ARRAY['pdf'], 25),
('Video Tutorial', 'Video-based learning content', ARRAY['mp4', 'avi', 'mov', 'webm'], 500),
('Article', 'Text-based articles and blog posts', ARRAY[]::TEXT[], 0),
('Interactive Quiz', 'Assessment and practice quizzes', ARRAY[]::TEXT[], 0),
('Template', 'Downloadable templates and formats', ARRAY['docx', 'xlsx', 'pptx', 'pdf'], 10),
('Checklist', 'Step-by-step checklists and guides', ARRAY[]::TEXT[], 0),
('Infographic', 'Visual information graphics', ARRAY['png', 'jpg', 'jpeg', 'svg'], 5),
('Audio Content', 'Podcasts and audio learning materials', ARRAY['mp3', 'wav', 'aac'], 100),
('Presentation', 'Slide presentations and decks', ARRAY['pptx', 'pdf'], 50),
('External Link', 'Links to external websites and resources', ARRAY[]::TEXT[], 0);

-- Insert Sample Resource Collections
INSERT INTO resource_collections (name, description, collection_type, target_audience, estimated_completion_hours, difficulty_level, is_featured) VALUES
('Complete Interview Preparation Kit', 'Comprehensive collection covering all aspects of job interviews', 'study_plan', ARRAY['Software Engineer', 'Data Scientist', 'Product Manager'], 40, 'intermediate', true),
('FAANG Company Preparation', 'Specialized resources for preparing for top tech companies', 'company_specific', ARRAY['Software Engineer', 'SDE'], 60, 'advanced', true),
('Fresher Placement Guide', 'Essential resources for new graduates entering the job market', 'curated_list', ARRAY['Fresh Graduate', 'Entry Level'], 25, 'beginner', true),
('Data Science Career Path', 'Complete roadmap for data science careers', 'study_plan', ARRAY['Data Scientist', 'ML Engineer'], 80, 'intermediate', false),
('Startup Interview Preparation', 'Resources tailored for startup company interviews', 'company_specific', ARRAY['Full Stack Developer', 'Product Manager'], 30, 'intermediate', false);

-- Function to update resource rating
CREATE OR REPLACE FUNCTION update_resource_rating(p_resource_id UUID)
RETURNS VOID AS $$
DECLARE
    avg_rating DECIMAL(3,2);
    total_ratings INTEGER;
BEGIN
    SELECT 
        COALESCE(AVG(rating), 0),
        COUNT(*)
    INTO avg_rating, total_ratings
    FROM user_resource_interactions 
    WHERE resource_id = p_resource_id 
    AND rating IS NOT NULL;
    
    UPDATE placement_resources 
    SET 
        rating_average = avg_rating,
        rating_count = total_ratings,
        updated_at = NOW()
    WHERE id = p_resource_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get user's recommended resources
CREATE OR REPLACE FUNCTION get_user_recommended_resources(
    p_user_id UUID,
    p_limit INTEGER DEFAULT 10
)
RETURNS TABLE(
    resource_id UUID,
    title VARCHAR,
    description TEXT,
    file_url TEXT,
    thumbnail_url TEXT,
    difficulty_level VARCHAR,
    estimated_read_time INTEGER,
    rating_average DECIMAL,
    category_name VARCHAR,
    relevance_score DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        pr.id,
        pr.title,
        pr.description,
        pr.file_url,
        pr.thumbnail_url,
        pr.difficulty_level,
        pr.estimated_read_time,
        pr.rating_average,
        rc.name,
        -- Calculate relevance score based on user's profile and interactions
        CASE 
            WHEN s.skills IS NOT NULL AND pr.tags IS NOT NULL THEN
                (array_length(s.skills & pr.tags, 1)::DECIMAL / GREATEST(array_length(s.skills, 1), 1)) * 100
            ELSE pr.rating_average * 20 -- Fallback to rating-based scoring
        END as relevance_score
    FROM placement_resources pr
    LEFT JOIN resource_categories rc ON pr.category_id = rc.id
    CROSS JOIN (
        SELECT skills 
        FROM students 
        WHERE user_id = p_user_id
        LIMIT 1
    ) s
    LEFT JOIN user_resource_interactions uri ON pr.id = uri.resource_id AND uri.user_id = p_user_id
    WHERE pr.is_active = true
    AND (uri.id IS NULL OR uri.interaction_type NOT IN ('complete', 'download')) -- Exclude already accessed resources
    ORDER BY 
        relevance_score DESC,
        pr.rating_average DESC,
        pr.view_count DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Note: Authentication and RLS policies removed for simplified access

COMMIT;

-- Success message
SELECT 'Placement Resources schema migration completed successfully!' as message;