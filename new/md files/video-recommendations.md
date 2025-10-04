# Video Recommendations System

## Overview
The HiredX Training Programs feature provides personalized video recommendations based on a simplified user profile analysis. The system focuses on three core data points to suggest the most relevant learning content for each user's career goals.

## Data Sources Analyzed

The recommendation system now uses only three key profile elements:

### 1. Skills (Comma Separated)
- Technical skills and programming languages
- Current expertise areas
- Technologies the user is familiar with

### 2. Projects (Comma Separated)
- Number of projects completed
- Project experience level
- Hands-on development background

### 3. Target Roles
- Desired job positions
- Career path objectives
- Professional goals

## Simplified Recommendation Algorithm

The system uses a streamlined scoring algorithm implemented in `Training.tsx`:

### Core Scoring Factors

1. **Skill Overlap (Weight: 4.0)**
   - Primary factor: Matches user's technical skills with video content
   - Higher scores for videos covering user's existing skills
   - Helps reinforce and deepen current knowledge

2. **Role Alignment (Weight: 3.0)**
   - Secondary factor: Aligns video content with target career roles
   - Prioritizes content relevant to desired job positions
   - Ensures learning path matches career objectives

3. **Project Experience Boost (Weight: 2.0)**
   - Tertiary factor: Considers user's project experience level
   - Users with < 3 projects get boosted recommendations for project/build content
   - Encourages hands-on learning and portfolio development

## AI-Enhanced Features

### Dynamic Quiz Generation
- AI generates personalized quizzes based on the three core profile elements
- Focuses specifically on skills, projects, and target roles
- Creates relevant assessment content for user's learning path

### Simplified Content Matching
- Direct matching between user skills and video tags
- Role-based content filtering
- Project-focused learning recommendations

## Data Persistence

### Local Storage
- User profile data stored in `hiredx_profile_form`
- Only skills, projects, and targetRoles fields are used for recommendations
- Simplified data structure for faster processing

## Recommendation Categories

### 1. Skill-Based Recommendations
- Videos directly matching user's technical skills
- Content tagged with user's programming languages and technologies
- Skill-specific tutorials and learning materials

### 2. Role-Specific Content
- Career path aligned learning materials
- Content relevant to target job positions
- Role-specific knowledge and practices

### 3. Project-Based Learning
- Hands-on coding projects and tutorials
- Build-focused content for users with limited project experience
- Portfolio development guidance

## Benefits of Simplified Approach

- **Faster Processing**: Reduced complexity leads to quicker recommendations
- **Clearer Logic**: Easier to understand and maintain recommendation logic
- **Focused Learning**: Concentrates on the most impactful factors for career development
- **Better Performance**: Streamlined algorithm with improved response times
- **User-Friendly**: Simpler profile requirements make the system more accessible

This simplified approach ensures that users receive highly relevant video recommendations based on the most critical factors: their current skills, project experience, and career aspirations.
