-- ===================================================
-- GATEKEEPER - FIX SUBFOLDER NAVIGATION (v2)
-- ===================================================

-- 1. DROP the old function first (Critical because parameter name changed)
DROP FUNCTION IF EXISTS get_folder_contents(TEXT);

-- 2. Create get_folder_contents with correct parameter name "p_parent_path"
CREATE OR REPLACE FUNCTION get_folder_contents(p_parent_path TEXT)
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
BEGIN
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
        -- Standardize slashes for comparison to handle slight mismatches
        REPLACE(fp.parent_path, '\', '/') = REPLACE(p_parent_path, '\', '/')
        -- Fallback: Try case-insensitive comparison if exact match fails
        OR LOWER(REPLACE(fp.parent_path, '\', '/')) = LOWER(REPLACE(p_parent_path, '\', '/'))
    AND fp.to_be_deleted = FALSE
    ORDER BY fp.is_directory DESC, fp.name ASC;
END;
$$ LANGUAGE plpgsql;
