-- Create test table for database connection testing
-- Execute this in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS _test_table (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_data TEXT DEFAULT 'connection_test',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert a test record
INSERT INTO _test_table (test_data) VALUES ('Database connection successful')
ON CONFLICT DO NOTHING;

-- Verify the table was created
SELECT * FROM _test_table LIMIT 1;