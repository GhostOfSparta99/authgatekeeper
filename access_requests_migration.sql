-- Create a table for access requests
CREATE TABLE IF NOT EXISTS access_requests (
    id BIGSERIAL PRIMARY KEY,
    file_id BIGINT REFERENCES file_permissions(id) ON DELETE CASCADE,
    device_id TEXT,
    file_path TEXT NOT NULL,
    request_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied')),
    user_email TEXT -- Optional: if you want to track who requested
);

-- Enable Realtime for this table so the frontend updates instantly
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime FOR TABLE file_permissions, system_status, access_requests;
COMMIT;

-- Policy to allow anyone to insert (simulating the C++ agent or local app)
ALTER TABLE access_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert to access_requests"
ON access_requests FOR INSERT
TO public
WITH CHECK (true);

CREATE POLICY "Allow public read to access_requests"
ON access_requests FOR SELECT
TO public
USING (true);

CREATE POLICY "Allow public update to access_requests"
ON access_requests FOR UPDATE
TO public
USING (true);
