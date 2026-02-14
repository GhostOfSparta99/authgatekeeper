-- ===================================================
-- GATEKEEPER - FIX CLAWSYNC DISPLAY (v2)
-- ===================================================

-- 1. Create scopes table (Required by new frontend)
CREATE TABLE IF NOT EXISTS monitored_scopes (
  id BIGSERIAL PRIMARY KEY,
  folder_name TEXT NOT NULL,
  root_path TEXT UNIQUE NOT NULL
);

-- 2. Populate with YOUR actual paths
INSERT INTO monitored_scopes (folder_name, root_path) 
VALUES 
  ('Documents', 'C:/Users/Adi/Documents'),
  ('Downloads', 'C:/Users/Adi/Downloads'),
  ('Desktop',   'C:/Users/Adi/Desktop'),
  ('Pictures',  'C:/Users/Adi/Pictures'),
  ('Videos',    'C:/Users/Adi/Videos')
ON CONFLICT (root_path) DO NOTHING;

-- 3. Grant access (Idempotent: Drop first to avoid error)
ALTER TABLE monitored_scopes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access" ON monitored_scopes;
CREATE POLICY "Allow all access" ON monitored_scopes FOR ALL USING (TRUE) WITH CHECK (TRUE);

-- 4. Publication (Idempotent: Check before creating)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime_scopes') THEN
        CREATE PUBLICATION supabase_realtime_scopes FOR TABLE monitored_scopes;
    ELSE
        ALTER PUBLICATION supabase_realtime_scopes ADD TABLE monitored_scopes;
    END IF;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 5. Fixed get_root_items to support Scope Filtering
CREATE OR REPLACE FUNCTION get_root_items(p_scope TEXT DEFAULT NULL)
RETURNS TABLE (
    id BIGINT,
    file_path TEXT,
    name TEXT,
    is_directory BOOLEAN,
    accessible BOOLEAN,
    file_size TEXT,
    file_extension TEXT,
    last_modified TIMESTAMP WITH TIME ZONE
) AS $$
DECLARE
    target_root TEXT;
BEGIN
    -- If a scope is provided (e.g., 'Documents'), find its path
    IF p_scope IS NOT NULL THEN
        SELECT root_path INTO target_root FROM monitored_scopes WHERE folder_name = p_scope;
        
        -- If scope exists, return items inside that root (parent_path = root_path)
        IF target_root IS NOT NULL THEN
            RETURN QUERY
            SELECT 
                fp.id,
                fp.file_path,
                fp.name,
                fp.is_directory,
                fp.accessible,
                fp.file_size,
                fp.file_extension,
                fp.last_modified
            FROM file_permissions fp
            WHERE 
                REPLACE(fp.parent_path, '\', '/') = REPLACE(target_root, '\', '/')
                OR LOWER(REPLACE(fp.parent_path, '\', '/')) = LOWER(REPLACE(target_root, '\', '/'))
            AND fp.to_be_deleted = FALSE
            ORDER BY fp.is_directory DESC, fp.name ASC;
            RETURN;
        END IF;
    END IF;

    -- Fallback: Return actual roots (orphans) if no scope or scope not found
    RETURN QUERY
    SELECT 
        fp.id,
        fp.file_path,
        fp.name,
        fp.is_directory,
        fp.accessible,
        fp.file_size,
        fp.file_extension,
        fp.last_modified
    FROM file_permissions fp
    WHERE NOT EXISTS (
        SELECT 1 FROM file_permissions parent 
        WHERE parent.file_path = fp.parent_path
    )
    AND fp.to_be_deleted = FALSE
    ORDER BY fp.is_directory DESC, fp.name ASC;
END;
$$ LANGUAGE plpgsql;
