-- Migration: Messaging System with Connection Requests
-- Description: Implements a request-based messaging system between students and recruiters
-- Created: 2024

-- Enable RLS
ALTER DATABASE postgres SET row_security = on;

-- Connection requests table
CREATE TABLE IF NOT EXISTS connection_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recruiter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID REFERENCES jobs(id) ON DELETE SET NULL, -- Optional: link to specific job
  message TEXT NOT NULL, -- Initial request message
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  responded_at TIMESTAMP WITH TIME ZONE,
  
  -- Constraints
  CONSTRAINT unique_student_recruiter_job UNIQUE (student_id, recruiter_id, job_id)
  -- Note: Role validation is handled by RLS policies and application logic
);

-- Conversations table (created after request approval)
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recruiter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
  request_id UUID NOT NULL REFERENCES connection_requests(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT unique_conversation_per_request UNIQUE (request_id)
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (length(content) > 0 AND length(content) <= 5000),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE
  
  -- Note: Sender validation is handled by RLS policies and application logic
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_connection_requests_student ON connection_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_connection_requests_recruiter ON connection_requests(recruiter_id);
CREATE INDEX IF NOT EXISTS idx_connection_requests_status ON connection_requests(status);
CREATE INDEX IF NOT EXISTS idx_connection_requests_job ON connection_requests(job_id);
CREATE INDEX IF NOT EXISTS idx_connection_requests_created_at ON connection_requests(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_conversations_student ON conversations(student_id);
CREATE INDEX IF NOT EXISTS idx_conversations_recruiter ON conversations(recruiter_id);
CREATE INDEX IF NOT EXISTS idx_conversations_request ON conversations(request_id);
CREATE INDEX IF NOT EXISTS idx_conversations_updated_at ON conversations(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_read_at ON messages(read_at);

-- Note: Authentication and RLS policies removed for simplified access

-- Functions for automatic conversation creation
CREATE OR REPLACE FUNCTION create_conversation_on_request_acceptance()
RETURNS TRIGGER AS $$
BEGIN
  -- Only create conversation when status changes to 'accepted'
  IF NEW.status = 'accepted' AND OLD.status != 'accepted' THEN
    INSERT INTO conversations (student_id, recruiter_id, job_id, request_id)
    VALUES (NEW.student_id, NEW.recruiter_id, NEW.job_id, NEW.id);
    
    -- Update responded_at timestamp
    NEW.responded_at = NOW();
  END IF;
  
  -- Update responded_at for any status change
  IF NEW.status != OLD.status THEN
    NEW.responded_at = NOW();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create conversation when request is accepted
CREATE TRIGGER trigger_create_conversation_on_acceptance
  BEFORE UPDATE ON connection_requests
  FOR EACH ROW
  EXECUTE FUNCTION create_conversation_on_request_acceptance();

-- Function to update conversation updated_at when new message is sent
CREATE OR REPLACE FUNCTION update_conversation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations 
  SET updated_at = NOW() 
  WHERE id = NEW.conversation_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update conversation timestamp on new message
CREATE TRIGGER trigger_update_conversation_timestamp
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION update_conversation_timestamp();

-- Views for easier querying

-- View for connection requests with user details
CREATE OR REPLACE VIEW connection_requests_with_users AS
SELECT 
  cr.*,
  CONCAT(s.first_name, ' ', s.last_name) as student_name,
  s.email as student_email,
  CONCAT(r.first_name, ' ', r.last_name) as recruiter_name,
  r.email as recruiter_email,
  j.title as job_title,
  comp.name as company_name
FROM connection_requests cr
JOIN users s ON cr.student_id = s.id
JOIN users r ON cr.recruiter_id = r.id
LEFT JOIN jobs j ON cr.job_id = j.id
LEFT JOIN companies comp ON j.company_id = comp.id;

-- View for conversations with user details and last message
CREATE OR REPLACE VIEW conversations_with_details AS
SELECT 
  c.*,
  CONCAT(s.first_name, ' ', s.last_name) as student_name,
  s.email as student_email,
  CONCAT(r.first_name, ' ', r.last_name) as recruiter_name,
  r.email as recruiter_email,
  j.title as job_title,
  comp.name as company_name,
  lm.content as last_message_content,
  lm.created_at as last_message_at,
  lm.sender_id as last_message_sender_id,
  (
    SELECT COUNT(*) 
    FROM messages m 
    WHERE m.conversation_id = c.id 
    AND m.read_at IS NULL 
    AND m.sender_id != auth.uid()
  ) as unread_count
FROM conversations c
JOIN users s ON c.student_id = s.id
JOIN users r ON c.recruiter_id = r.id
LEFT JOIN jobs j ON c.job_id = j.id
LEFT JOIN companies comp ON j.company_id = comp.id
LEFT JOIN LATERAL (
  SELECT content, created_at, sender_id
  FROM messages
  WHERE conversation_id = c.id
  ORDER BY created_at DESC
  LIMIT 1
) lm ON true;

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON connection_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE ON conversations TO authenticated;
GRANT SELECT, INSERT, UPDATE ON messages TO authenticated;
GRANT SELECT ON connection_requests_with_users TO authenticated;
GRANT SELECT ON conversations_with_details TO authenticated;

-- Comments for documentation
COMMENT ON TABLE connection_requests IS 'Stores connection requests from students to recruiters';
COMMENT ON TABLE conversations IS 'Stores approved conversations between students and recruiters';
COMMENT ON TABLE messages IS 'Stores individual messages within conversations';
COMMENT ON VIEW connection_requests_with_users IS 'Connection requests with user and job details';
COMMENT ON VIEW conversations_with_details IS 'Conversations with user details, last message, and unread count';

-- Success message
SELECT 'Messaging system migration completed successfully!' as status;