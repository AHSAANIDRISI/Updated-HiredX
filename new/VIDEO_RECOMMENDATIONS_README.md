# Video Recommendations System

## Overview

The Video Recommendations System is a comprehensive solution that provides personalized learning content to users based on their skills, learning history, and preferences. It integrates with the YouTube Data API to fetch real-time video content and provides intelligent recommendations.

## Features

### 🎯 Personalized Recommendations
- **Skill-based matching**: Videos recommended based on user's skills and profile
- **Learning history**: Considers previously watched videos and completion rates
- **Difficulty progression**: Suggests content appropriate to user's skill level
- **Quality scoring**: Prioritizes high-quality, verified content

### 📊 Learning Analytics
- **Watch time tracking**: Monitor how much time users spend on each video
- **Completion rates**: Track video completion percentages
- **Progress monitoring**: Follow user advancement through learning paths
- **Engagement metrics**: Like, bookmark, and rating functionality

### 🛤️ Structured Learning Paths
- **Curated sequences**: Organized video collections for specific skills
- **Progressive difficulty**: Structured progression from beginner to advanced
- **Flexible pacing**: Users can learn at their own speed
- **Progress tracking**: Monitor advancement through learning paths

### ⚡ Performance Optimizations
- **Intelligent caching**: Reduces API calls and improves response times
- **Debounced search**: Prevents excessive API requests during typing
- **Efficient indexing**: Optimized database queries for fast retrieval
- **Background processing**: Async operations for better user experience

## Database Schema

### Core Tables

#### 1. `video_categories`
Stores video categories for organization and filtering.

```sql
CREATE TABLE video_categories (
    id UUID PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 2. `videos`
Caches video metadata from YouTube API for faster access.

```sql
CREATE TABLE videos (
    id UUID PRIMARY KEY,
    youtube_id VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    channel_name VARCHAR(200),
    thumbnail_url TEXT,
    duration VARCHAR(20),
    view_count BIGINT,
    tags TEXT[],
    difficulty_level VARCHAR(20),
    quality_score INTEGER,
    -- ... other fields
);
```

#### 3. `user_video_interactions`
Tracks all user interactions with videos.

```sql
CREATE TABLE user_video_interactions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    video_id UUID REFERENCES videos(id),
    interaction_type VARCHAR(50), -- 'view', 'like', 'bookmark', 'complete', 'skip'
    watch_duration INTEGER,
    completion_percentage DECIMAL(5,2),
    rating INTEGER,
    notes TEXT,
    -- ... timestamps
);
```

#### 4. `learning_paths`
Defines structured learning sequences.

```sql
CREATE TABLE learning_paths (
    id UUID PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    skill_focus TEXT[],
    difficulty_level VARCHAR(20),
    estimated_hours INTEGER,
    is_featured BOOLEAN,
    -- ... other fields
);
```

### Analytics Tables

- `user_skill_assessments`: Track user skill levels and progress
- `video_search_analytics`: Monitor search patterns and click-through rates
- `video_recommendations_cache`: Cache personalized recommendations

## Installation & Setup

### 1. Database Migration

#### Option A: Using the Migration Script
```bash
# Install dependencies
npm install @supabase/supabase-js dotenv

# Run the migration
node scripts/run-migration.js
```

#### Option B: Using Supabase CLI
```bash
# Initialize Supabase (if not already done)
supabase init

# Link to your project
supabase link --project-ref YOUR_PROJECT_REF

# Apply the migration
supabase db push
```

#### Option C: Manual SQL Execution
1. Open your Supabase dashboard
2. Go to SQL Editor
3. Copy and paste the contents of `migrations/002_video_recommendations.sql`
4. Execute the migration

### 2. Environment Configuration

Add the YouTube Data API key to your `.env` file:

```env
# YouTube Data API Configuration
YOUTUBE_API_KEY=your_youtube_api_key_here
```

### 3. Get YouTube Data API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the YouTube Data API v3
4. Create credentials (API Key)
5. Restrict the API key to YouTube Data API v3
6. Add the key to your `.env` file

## API Endpoints

The system provides several API endpoints for video recommendations:

### GET `/api/videos/recommendations`
Get personalized video recommendations for the current user.

**Query Parameters:**
- `limit` (optional): Number of videos to return (default: 10)
- `difficulty` (optional): Filter by difficulty level
- `category` (optional): Filter by category

**Response:**
```json
{
  "videos": [
    {
      "id": "uuid",
      "youtubeId": "dQw4w9WgXcQ",
      "title": "Video Title",
      "channelName": "Channel Name",
      "thumbnail": "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
      "duration": "10:30",
      "difficulty": "beginner",
      "relevanceScore": 85.5
    }
  ],
  "cached": false,
  "totalCount": 50
}
```

### POST `/api/videos/search`
Search for videos based on query and user preferences.

**Request Body:**
```json
{
  "query": "react hooks tutorial",
  "difficulty": "intermediate",
  "limit": 15
}
```

### POST `/api/videos/interaction`
Track user interaction with a video.

**Request Body:**
```json
{
  "videoId": "uuid",
  "interactionType": "view",
  "watchDuration": 300,
  "totalDuration": 600,
  "rating": 4
}
```

## Frontend Integration

The frontend component (`Training.tsx`) automatically:

1. **Fetches personalized recommendations** based on user profile
2. **Displays loading states** during API calls
3. **Implements debounced search** to prevent excessive API requests
4. **Tracks user interactions** for analytics
5. **Caches results** for improved performance

### Key Features in UI:

- **Dynamic video cards** with thumbnails, duration, and difficulty badges
- **Search functionality** with real-time results
- **Loading states** with skeleton screens
- **Error handling** with user-friendly messages
- **Responsive design** for all device sizes

## Usage Examples

### 1. Get User's Learning Statistics
```sql
SELECT * FROM user_video_stats WHERE user_id = 'user-uuid';
```

### 2. Track Video Completion
```sql
INSERT INTO user_video_interactions (user_id, video_id, interaction_type, watch_duration, total_duration)
VALUES ('user-uuid', 'video-uuid', 'view', 300, 600);
```

### 3. Get Popular Videos
```sql
SELECT * FROM popular_videos 
WHERE difficulty_level = 'beginner' 
ORDER BY unique_viewers DESC 
LIMIT 10;
```

### 4. Create Learning Path
```sql
INSERT INTO learning_paths (name, description, skill_focus, difficulty_level)
VALUES ('React Fundamentals', 'Learn React from basics to advanced', ARRAY['React', 'JavaScript'], 'beginner');
```

## Performance Considerations

### Database Optimization
- **Indexes**: Optimized for common query patterns
- **Generated columns**: Automatic calculation of completion percentages
- **Partitioning**: Consider partitioning large tables by date
- **Archiving**: Implement data archiving for old analytics data

### Caching Strategy
- **Redis integration**: Consider Redis for high-frequency cache operations
- **CDN**: Use CDN for video thumbnails and static assets
- **API rate limiting**: Implement rate limiting for YouTube API calls
- **Background jobs**: Process analytics data asynchronously

### Monitoring
- **Query performance**: Monitor slow queries and optimize
- **API usage**: Track YouTube API quota usage
- **User engagement**: Monitor completion rates and user satisfaction
- **Error rates**: Track and alert on high error rates

## Security Features

### Row Level Security (RLS)
- Users can only access their own data
- Public read access for videos and categories
- Secure handling of sensitive information

### Data Validation
- Input validation on all API endpoints
- SQL injection prevention
- Rate limiting on API calls
- Secure API key management

## Testing

The system includes comprehensive testing capabilities:

### Unit Tests
```bash
# Run backend tests
npm run test:backend

# Run frontend tests
npm run test:frontend
```

### Integration Tests
```bash
# Test database operations
npm run test:db

# Test API endpoints
npm run test:api
```

### End-to-End Tests
```bash
# Run E2E tests with TestSprite
npm run test:e2e
```

## Troubleshooting

### Common Issues

#### 1. YouTube API Quota Exceeded
**Solution**: Implement caching and reduce API calls
```javascript
// Check cache before making API call
const cachedResults = await getCachedRecommendations(userId);
if (cachedResults && !isExpired(cachedResults)) {
  return cachedResults;
}
```

#### 2. Slow Query Performance
**Solution**: Check and optimize indexes
```sql
-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM videos WHERE tags && ARRAY['react'];

-- Add missing indexes
CREATE INDEX idx_videos_tags_gin ON videos USING GIN(tags);
```

#### 3. High Memory Usage
**Solution**: Implement pagination and limit result sets
```javascript
// Implement cursor-based pagination
const getVideos = async (cursor, limit = 10) => {
  return await supabase
    .from('videos')
    .select('*')
    .gt('created_at', cursor)
    .limit(limit);
};
```

### Debug Mode
Enable debug logging in development:
```env
DEBUG_VIDEO_RECOMMENDATIONS=true
LOG_LEVEL=debug
```

## Contributing

### Development Setup
1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables
4. Run migrations: `node scripts/run-migration.js`
5. Start development server: `npm run dev`

### Code Style
- Follow existing code conventions
- Add tests for new features
- Update documentation
- Use TypeScript for type safety

### Pull Request Process
1. Create feature branch
2. Implement changes with tests
3. Update documentation
4. Submit pull request
5. Address review feedback

## Support

For issues and questions:
1. Check the troubleshooting section
2. Search existing issues
3. Create a new issue with detailed information
4. Include error logs and reproduction steps

## License

This project is licensed under the MIT License. See LICENSE file for details.