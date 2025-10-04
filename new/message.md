# Messaging System Documentation

## Overview
The platform's messaging system enables seamless communication between students and recruiters, with chat functionality integrated directly into the Job Fair experience.

## Communication Flow

### Initial Contact
- **Students**: Can initiate conversations with recruiters directly from the Job Fair page by clicking "Chat / Q&A" on company booth profiles
- **Recruiters**: Can reach out to students based on their profiles and applications
- **System**: Automatically creates conversation threads when contact is initiated from the Job Fair page or other entry points

### Message Types
- **Direct Messages**: One-on-one conversations between students and recruiters
- **Q&A Sessions**: Public questions that can be answered by company representatives
- **Application Follow-ups**: Messages related to specific job applications
- **General Inquiries**: Questions about company culture, roles, or opportunities

## Job Fair Integration

### Chat Initiation from Company Profiles
- Students browse company booths on the Job Fair page
- Each company booth displays:
  - Company name and logo
  - Location and available roles
  - Company description
  - "Chat / Q&A" button for direct communication
- Clicking "Chat / Q&A" opens a messaging interface with the selected company
- Chat context includes company information and student profile for personalized conversations

### Company Booth Features
- **Real-time Availability**: Shows if company representatives are online
- **Response Time**: Displays average response time for the company
- **Active Conversations**: Number of ongoing chats with the company

## Communication Features

### Real-time Messaging
- Instant message delivery using WebSocket connections
- Typing indicators and read receipts
- Online/offline status for participants
- Message history persistence

### Message Organization
- Conversation threads grouped by company/recruiter
- Search functionality across all conversations
- Message filtering by date, company, or message type
- Starred/important message marking

### Notifications
- Push notifications for new messages
- Email notifications for missed messages
- In-app notification badges
- Customizable notification preferences

## Communication Workflow

### For Students
1. **Browse Job Fair**: Navigate to the Job Fair page
2. **Explore Companies**: View company booths and available positions
3. **Initiate Chat**: Click "Chat / Q&A" on interesting company profiles
4. **Engage**: Ask questions about roles, culture, application process
5. **Follow Up**: Continue conversations and track application status

### For Recruiters
1. **Monitor Booth**: Receive notifications when students initiate chats
2. **Respond Promptly**: Answer questions and provide information
3. **Screen Candidates**: Assess student interest and qualifications
4. **Schedule Interviews**: Coordinate next steps in the hiring process
5. **Maintain Relationships**: Keep ongoing communication with potential hires

## Message Categories

### Student Inquiries
- **Role-specific Questions**: Details about job responsibilities, requirements
- **Company Culture**: Work environment, team structure, values
- **Application Process**: Timeline, interview stages, requirements
- **Compensation**: Salary ranges, benefits, growth opportunities
- **Technical Questions**: Technology stack, project types, learning opportunities

### Recruiter Responses
- **Information Sharing**: Company details, role descriptions, team information
- **Screening Questions**: Candidate qualifications, experience, interests
- **Next Steps**: Interview scheduling, application guidance
- **Follow-ups**: Application status updates, feedback

## Privacy and Security

### Data Protection
- End-to-end encryption for sensitive conversations
- Message retention policies
- User consent for data sharing
- GDPR compliance for international users

### Moderation
- Automated content filtering
- Report and block functionality
- Human moderation for escalated issues
- Community guidelines enforcement

## Integration Features

### Profile Integration
- Student profiles automatically shared in chat context
- Resume and portfolio links accessible to recruiters
- Application history visible in conversations
- Skill matching suggestions

### Calendar Integration
- Interview scheduling within chat interface
- Calendar invites sent through messaging
- Reminder notifications for scheduled events
- Time zone handling for remote interviews

### Application Tracking
- Link conversations to specific job applications
- Track application progress through chat
- Automated status updates
- Document sharing capabilities

## Technical Implementation

### Real-time Communication
- WebSocket connections for instant messaging
- Message queuing for offline users
- Connection retry logic for reliability
- Scalable architecture for high concurrent users

### Database Schema
```sql
-- Conversations table
CREATE TABLE conversations (
  id UUID PRIMARY KEY,
  student_id UUID REFERENCES students(id),
  company_id UUID REFERENCES companies(id),
  recruiter_id UUID REFERENCES recruiters(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  status VARCHAR(20) DEFAULT 'active'
);

-- Messages table
CREATE TABLE messages (
  id UUID PRIMARY KEY,
  conversation_id UUID REFERENCES conversations(id),
  sender_id UUID,
  sender_type VARCHAR(20), -- 'student' or 'recruiter'
  content TEXT NOT NULL,
  message_type VARCHAR(20) DEFAULT 'text',
  created_at TIMESTAMP DEFAULT NOW(),
  read_at TIMESTAMP,
  edited_at TIMESTAMP
);
```

### API Endpoints
- `POST /api/conversations` - Create new conversation from Job Fair
- `GET /api/conversations` - List user conversations
- `POST /api/messages` - Send message
- `GET /api/messages/:conversationId` - Get conversation history
- `PUT /api/messages/:messageId/read` - Mark message as read

## Future Enhancements

### Advanced Features
- **Video/Voice Messaging**: Rich media communication options
- **AI-powered Suggestions**: Smart reply suggestions and conversation insights
- **Integration with External Tools**: Slack, Microsoft Teams, LinkedIn
- **Advanced Analytics**: Conversation metrics and engagement tracking

### Mobile Optimization
- Native mobile app with push notifications
- Offline message synchronization
- Mobile-optimized chat interface
- Voice-to-text messaging

## Support and Guidelines

### For Students
- **Best Practices**: Professional communication guidelines
- **Response Expectations**: Typical response times from companies
- **Troubleshooting**: Common issues and solutions
- **Privacy Settings**: How to manage conversation privacy

### For Recruiters
- **Engagement Tips**: Effective communication strategies
- **Compliance Guidelines**: Legal and ethical communication standards
- **Analytics Dashboard**: Conversation metrics and insights
- **Integration Setup**: Connecting with existing recruitment tools

## Conclusion

The messaging system serves as the primary communication bridge between students and recruiters, with the Job Fair page acting as the main entry point for initiating conversations. This integration ensures that students can seamlessly transition from browsing opportunities to engaging with potential employers, creating a streamlined and effective recruitment experience.