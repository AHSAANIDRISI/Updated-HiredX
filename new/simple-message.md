# Simple Messaging System - MVP Features

## Core Requirements (Must Have)

### 1. Connection Request System
- **Request-based messaging**: Students send connection requests to recruiters
- **Approval workflow**: Recruiters must accept requests before messaging begins
- **Request status tracking**: Pending, Accepted, Declined

### 2. Basic Text Messaging (After Approval)
- **Real-time text communication** between students and recruiters
- **Message status indicators**: Sent, Delivered, Read
- **Simple conversation threads** organized by job applications

### 2. User Interface
```
┌─────────────────────────────────────┐
│ Messages                            │
├─────────────────────────────────────┤
│ 📧 TechCorp Recruiter              │
│    "Thanks for applying..."         │
│    2 hours ago                      │
├─────────────────────────────────────┤
│ 📧 StartupXYZ HR                   │
│    "Interview scheduled for..."     │
│    1 day ago                        │
└─────────────────────────────────────┘
```

### 3. Message Access Points
- **From Job Applications**: "Message Recruiter" button on job listings
- **From Dashboard**: Dedicated Messages section
- **From Profiles**: Contact button on recruiter/student profiles

### 4. Basic Notifications
- **Browser notifications** for new messages
- **Email notifications** (optional, can be disabled)
- **Unread message counter** in navigation

## Database Schema (Minimal)

```sql
-- Connection requests table
CREATE TABLE connection_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES users(id),
  recruiter_id UUID REFERENCES users(id),
  job_id UUID REFERENCES jobs(id), -- Optional: link to specific job
  message TEXT, -- Initial request message
  status VARCHAR(20) DEFAULT 'pending', -- pending, accepted, declined
  created_at TIMESTAMP DEFAULT NOW(),
  responded_at TIMESTAMP
);

-- Conversations table (created after request approval)
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES users(id),
  recruiter_id UUID REFERENCES users(id),
  job_id UUID REFERENCES jobs(id),
  request_id UUID REFERENCES connection_requests(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Messages table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id),
  sender_id UUID REFERENCES users(id),
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  read_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_connection_requests_student ON connection_requests(student_id);
CREATE INDEX idx_connection_requests_recruiter ON connection_requests(recruiter_id);
CREATE INDEX idx_connection_requests_status ON connection_requests(status);
CREATE INDEX idx_conversations_student ON conversations(student_id);
CREATE INDEX idx_conversations_recruiter ON conversations(recruiter_id);
CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
```

## API Endpoints (Essential)

### 1. Send Connection Request
```typescript
POST /api/messages/requests
{
  "recruiterId": "uuid",
  "jobId": "uuid", // optional
  "message": "Hi, I'm interested in the Frontend Developer position..."
}
```

### 2. Get Connection Requests
```typescript
GET /api/messages/requests
// Returns pending requests for recruiters, sent requests for students
```

### 3. Respond to Request
```typescript
PUT /api/messages/requests/:id
{
  "status": "accepted" // or "declined"
}
```

### 4. Get Conversations
```typescript
GET /api/messages/conversations
// Returns list of approved conversations for current user
```

### 5. Get Messages
```typescript
GET /api/messages/conversations/:id
// Returns messages for specific conversation
```

### 6. Send Message
```typescript
POST /api/messages/conversations/:id
{
  "content": "Hello, I'm interested in the position..."
}
```

### 7. Mark as Read
```typescript
PUT /api/messages/:messageId/read
// Updates read_at timestamp
```

## Frontend Components (Basic)

### 1. MessagesList Component
```typescript
interface Message {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
  readAt?: string;
}

interface Conversation {
  id: string;
  otherUser: {
    id: string;
    name: string;
    role: 'student' | 'recruiter';
  };
  lastMessage: Message;
  unreadCount: number;
}
```

### 2. ChatWindow Component
```typescript
interface ChatWindowProps {
  conversationId: string;
  messages: Message[];
  onSendMessage: (content: string) => void;
}
```

## Implementation Priority

### Phase 1 (Week 1) - Core Messaging
1. ✅ Database tables creation
2. ✅ Basic API endpoints
3. ✅ Simple UI for viewing conversations
4. ✅ Send/receive text messages

### Phase 2 (Week 2) - Real-time Features
1. ✅ WebSocket integration for real-time updates
2. ✅ Message status indicators
3. ✅ Basic notifications
4. ✅ Unread message counters

### Phase 3 (Week 3) - Polish
1. ✅ Message timestamps
2. ✅ Better UI/UX design
3. ✅ Mobile responsiveness
4. ✅ Basic error handling

## Technical Stack

### Backend
- **Database**: PostgreSQL (Supabase)
- **Real-time**: Supabase Realtime subscriptions
- **API**: REST endpoints with TypeScript

### Frontend
- **Framework**: React with TypeScript
- **State Management**: React hooks (useState, useEffect)
- **Real-time**: Supabase client subscriptions
- **UI**: Tailwind CSS for styling

## Security (Basic)

### Row Level Security (RLS)
```sql
-- Users can only see their own connection requests
CREATE POLICY "Users can view own requests" ON connection_requests
  FOR SELECT USING (
    auth.uid() = student_id OR auth.uid() = recruiter_id
  );

-- Only students can create requests
CREATE POLICY "Students can create requests" ON connection_requests
  FOR INSERT WITH CHECK (
    auth.uid() = student_id AND 
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'student')
  );

-- Only recruiters can update request status
CREATE POLICY "Recruiters can update requests" ON connection_requests
  FOR UPDATE USING (
    auth.uid() = recruiter_id AND 
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'recruiter')
  );

-- Users can only see their own conversations
CREATE POLICY "Users can view own conversations" ON conversations
  FOR SELECT USING (
    auth.uid() = student_id OR auth.uid() = recruiter_id
  );

-- Users can only see messages in their conversations
CREATE POLICY "Users can view own messages" ON messages
  FOR SELECT USING (
    conversation_id IN (
      SELECT id FROM conversations 
      WHERE auth.uid() = student_id OR auth.uid() = recruiter_id
    )
  );
```

## User Flows

### Student Initiating Contact
1. Student views job posting
2. Clicks "Request to Message" button
3. Connection request modal opens
4. Student types initial message and sends request
5. Connection request created with 'pending' status
6. Recruiter receives notification

### Recruiter Reviewing Request
1. Recruiter sees notification for new request
2. Opens Requests section
3. Reviews student profile and initial message
4. Clicks "Accept" or "Decline"
5. If accepted, conversation is created
6. Student receives approval notification

### Messaging After Approval
1. Both parties can now access the conversation
2. Real-time messaging begins
3. Standard message features apply

## Future Enhancements (After MVP)

### Phase 4+ (Optional)
- File attachments
- Message search
- Message templates
- Bulk messaging
- Advanced notifications
- Message encryption
- Video/voice calls
- AI-powered suggestions

## Testing Strategy

### Unit Tests
- API endpoint testing
- Component rendering tests
- Message validation

### Integration Tests
- End-to-end messaging flow
- Real-time updates
- Notification delivery

### Manual Testing
- Cross-browser compatibility
- Mobile responsiveness
- Performance with multiple messages

## Performance Considerations

### Optimization
- **Pagination**: Load messages in chunks (20-50 per page)
- **Caching**: Cache conversation list
- **Debouncing**: Debounce typing indicators
- **Lazy Loading**: Load conversations on demand

### Monitoring
- Message delivery success rate
- Real-time connection stability
- API response times
- User engagement metrics

---

**Success Criteria for MVP:**
- Students can message recruiters about job applications
- Recruiters can respond to student inquiries
- Messages are delivered in real-time
- Basic notification system works
- Mobile-friendly interface
- Secure message access (RLS)

*This simplified messaging system provides the essential communication features needed for the platform while keeping development time and complexity minimal.*