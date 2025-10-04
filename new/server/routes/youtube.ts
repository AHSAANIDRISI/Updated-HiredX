import { Router } from 'express';

const router = Router();

// YouTube Data API v3 configuration
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE_URL = 'https://www.googleapis.com/youtube/v3';

// Cache for storing search results (simple in-memory cache)
const searchCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

interface YouTubeVideo {
  id: string;
  title: string;
  channel: string;
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  quality?: number;
  thumbnail: string;
  duration: string;
  viewCount: string;
  publishedAt: string;
}

// Function to determine difficulty based on title and description
function determineDifficulty(title: string, description: string): 'beginner' | 'intermediate' | 'advanced' {
  const text = (title + ' ' + description).toLowerCase();
  
  if (text.includes('beginner') || text.includes('basics') || text.includes('introduction') || 
      text.includes('getting started') || text.includes('tutorial') || text.includes('101')) {
    return 'beginner';
  }
  
  if (text.includes('advanced') || text.includes('expert') || text.includes('master') || 
      text.includes('deep dive') || text.includes('production') || text.includes('enterprise')) {
    return 'advanced';
  }
  
  return 'intermediate';
}

// Function to extract tags from title and description
function extractTags(title: string, description: string, query: string): string[] {
  const text = (title + ' ' + description).toLowerCase();
  const commonTags = [
    'react', 'nextjs', 'next.js', 'vue', 'angular', 'javascript', 'typescript',
    'node', 'express', 'python', 'django', 'flask', 'java', 'spring',
    'html', 'css', 'sass', 'tailwind', 'bootstrap',
    'mongodb', 'mysql', 'postgresql', 'sql', 'database',
    'aws', 'docker', 'kubernetes', 'devops', 'git',
    'frontend', 'backend', 'fullstack', 'api', 'rest',
    'tutorial', 'course', 'project', 'build', 'deploy',
    'beginner', 'intermediate', 'advanced'
  ];
  
  const foundTags = commonTags.filter(tag => text.includes(tag));
  
  // Add the search query as a tag
  if (query && !foundTags.includes(query.toLowerCase())) {
    foundTags.push(query.toLowerCase());
  }
  
  return foundTags;
}

// Search YouTube videos
router.get('/search', async (req, res) => {
  try {
    const { q: query, maxResults = 12 } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }
    
    if (!YOUTUBE_API_KEY) {
      // Fallback to static data if no API key
      const fallbackVideos: YouTubeVideo[] = [
        {
          id: "SqcY0GlETPk",
          title: "React Hooks in 100 Minutes",
          channel: "Web Dev Simplified",
          tags: ["react", "frontend", "hooks", "tutorial"],
          difficulty: "beginner",
          quality: 5,
          thumbnail: `https://img.youtube.com/vi/SqcY0GlETPk/hqdefault.jpg`,
          duration: "PT1H40M",
          viewCount: "500000",
          publishedAt: "2023-01-01T00:00:00Z"
        },
        {
          id: "wm5gMKuwSYk",
          title: "Next.js in 100 Seconds",
          channel: "Fireship",
          tags: ["nextjs", "next.js", "react", "frontend"],
          difficulty: "beginner",
          quality: 5,
          thumbnail: `https://img.youtube.com/vi/wm5gMKuwSYk/hqdefault.jpg`,
          duration: "PT2M",
          viewCount: "1000000",
          publishedAt: "2023-01-01T00:00:00Z"
        }
      ];
      
      const filtered = fallbackVideos.filter(video => 
        video.title.toLowerCase().includes(query.toString().toLowerCase()) ||
        video.tags.some(tag => tag.includes(query.toString().toLowerCase()))
      );
      
      return res.json({ videos: filtered, source: 'fallback' });
    }
    
    const cacheKey = `${query}_${maxResults}`;
    const cached = searchCache.get(cacheKey);
    
    // Check cache
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return res.json({ videos: cached.data, source: 'cache' });
    }
    
    // Search for programming/tutorial videos
    const searchQuery = `${query} programming tutorial`;
    const searchUrl = `${YOUTUBE_API_BASE_URL}/search?` +
      `part=snippet&type=video&q=${encodeURIComponent(searchQuery)}&` +
      `maxResults=${maxResults}&key=${YOUTUBE_API_KEY}&` +
      `videoCategoryId=27&order=relevance&videoDefinition=high`;
    
    const searchResponse = await fetch(searchUrl);
    const searchData = await searchResponse.json();
    
    if (!searchResponse.ok) {
      throw new Error(searchData.error?.message || 'YouTube API error');
    }
    
    if (!searchData.items || searchData.items.length === 0) {
      return res.json({ videos: [], source: 'youtube' });
    }
    
    // Get video details (duration, view count, etc.)
    const videoIds = searchData.items.map((item: any) => item.id.videoId).join(',');
    const detailsUrl = `${YOUTUBE_API_BASE_URL}/videos?` +
      `part=contentDetails,statistics&id=${videoIds}&key=${YOUTUBE_API_KEY}`;
    
    const detailsResponse = await fetch(detailsUrl);
    const detailsData = await detailsResponse.json();
    
    // Combine search results with details
    const videos: YouTubeVideo[] = searchData.items.map((item: any, index: number) => {
      const details = detailsData.items?.find((d: any) => d.id === item.id.videoId);
      const title = item.snippet.title;
      const description = item.snippet.description || '';
      
      return {
        id: item.id.videoId,
        title: title,
        channel: item.snippet.channelTitle,
        tags: extractTags(title, description, query.toString()),
        difficulty: determineDifficulty(title, description),
        quality: Math.floor(Math.random() * 2) + 4, // Random quality 4-5
        thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default?.url,
        duration: details?.contentDetails?.duration || 'PT0M',
        viewCount: details?.statistics?.viewCount || '0',
        publishedAt: item.snippet.publishedAt
      };
    });
    
    // Cache the results
    searchCache.set(cacheKey, { data: videos, timestamp: Date.now() });
    
    res.json({ videos, source: 'youtube' });
    
  } catch (error: any) {
    console.error('YouTube API error:', error);
    res.status(500).json({ 
      error: 'Failed to search videos', 
      message: error.message,
      fallback: true
    });
  }
});

// Get trending programming videos
router.get('/trending', async (req, res) => {
  try {
    const { maxResults = 12 } = req.query;
    
    if (!YOUTUBE_API_KEY) {
      return res.status(503).json({ error: 'YouTube API not configured' });
    }
    
    const cacheKey = `trending_${maxResults}`;
    const cached = searchCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return res.json({ videos: cached.data, source: 'cache' });
    }
    
    // Get trending videos in Education category
    const trendingUrl = `${YOUTUBE_API_BASE_URL}/videos?` +
      `part=snippet,contentDetails,statistics&chart=mostPopular&` +
      `videoCategoryId=27&maxResults=${maxResults}&key=${YOUTUBE_API_KEY}&` +
      `regionCode=US`;
    
    const response = await fetch(trendingUrl);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'YouTube API error');
    }
    
    const videos: YouTubeVideo[] = data.items
      .filter((item: any) => {
        const title = item.snippet.title.toLowerCase();
        return title.includes('programming') || title.includes('coding') || 
               title.includes('tutorial') || title.includes('javascript') ||
               title.includes('python') || title.includes('react') ||
               title.includes('web development');
      })
      .map((item: any) => {
        const title = item.snippet.title;
        const description = item.snippet.description || '';
        
        return {
          id: item.id,
          title: title,
          channel: item.snippet.channelTitle,
          tags: extractTags(title, description, 'programming'),
          difficulty: determineDifficulty(title, description),
          quality: Math.floor(Math.random() * 2) + 4,
          thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default?.url,
          duration: item.contentDetails?.duration || 'PT0M',
          viewCount: item.statistics?.viewCount || '0',
          publishedAt: item.snippet.publishedAt
        };
      });
    
    searchCache.set(cacheKey, { data: videos, timestamp: Date.now() });
    
    res.json({ videos, source: 'youtube' });
    
  } catch (error: any) {
    console.error('YouTube trending API error:', error);
    res.status(500).json({ 
      error: 'Failed to get trending videos', 
      message: error.message 
    });
  }
});

export default router;