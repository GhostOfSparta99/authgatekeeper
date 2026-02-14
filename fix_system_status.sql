-- ===================================================
-- GATEKEEPER - FIX SYSTEM STATUS (Service Offline Issue)
-- ===================================================

-- 1. DROP and RECREATE table to match Frontend expectations
DROP TABLE IF EXISTS system_status;

CREATE TABLE system_status (
    id INT PRIMARY KEY,
    service_name TEXT UNIQUE NOT NULL, -- Added this column
    service_online BOOLEAN DEFAULT FALSE,
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Insert the row that C++ service updates (ID=1)
-- AND that Frontend reads (service_name='ClawGatekeeper')
INSERT INTO system_status (id, service_name, service_online, last_seen)
VALUES (1, 'ClawGatekeeper', false, NOW())
ON CONFLICT (id) DO UPDATE 
SET service_name = 'ClawGatekeeper'; -- Ensure name is correct

-- 3. Grant access
ALTER TABLE system_status ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read status
CREATE POLICY "Public Read Status" ON system_status FOR SELECT TO anon, authenticated USING (true);

-- Allow service to update status (updates based on ID=1)
CREATE POLICY "Service Update Status" ON system_status FOR UPDATE TO anon, authenticated USING (true);

-- Allow service to insert if missing
CREATE POLICY "Service Insert Status" ON system_status FOR INSERT TO anon, authenticated WITH CHECK (true);
