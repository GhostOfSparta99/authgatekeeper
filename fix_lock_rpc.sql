-- ===================================================
-- GATEKEEPER - FIX LOCK MECHANISM (RPCs) - v2
-- ===================================================

-- 1. DROP old functions first (To change return type)
DROP FUNCTION IF EXISTS toggle_file_permission(TEXT, BOOLEAN);
DROP FUNCTION IF EXISTS toggle_folder_tree(TEXT, BOOLEAN);

-- 2. Create toggle_file_permission
-- Called by frontend when clicking lock on a single file
CREATE OR REPLACE FUNCTION toggle_file_permission(p_file_path TEXT, p_lock BOOLEAN)
RETURNS VOID AS $$
BEGIN
    UPDATE file_permissions
    SET accessible = NOT p_lock -- Lock=true means accessible=false
    WHERE file_path = p_file_path;
END;
$$ LANGUAGE plpgsql;

-- 3. Create toggle_folder_tree
-- Called by frontend when lock/unlocking a folder recursively
CREATE OR REPLACE FUNCTION toggle_folder_tree(p_folder_path TEXT, p_lock BOOLEAN)
RETURNS VOID AS $$
BEGIN
    -- Update the folder itself
    UPDATE file_permissions
    SET accessible = NOT p_lock
    WHERE file_path = p_folder_path;

    -- Update all children (recursive logic based on path prefix)
    -- We use a standardized slash check to be safe
    UPDATE file_permissions
    SET accessible = NOT p_lock
    WHERE 
        REPLACE(file_path, '\', '/') LIKE REPLACE(p_folder_path, '\', '/') || '/%';
END;
$$ LANGUAGE plpgsql;

-- 4. Grant verify execution
GRANT EXECUTE ON FUNCTION toggle_file_permission(TEXT, BOOLEAN) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION toggle_folder_tree(TEXT, BOOLEAN) TO anon, authenticated, service_role;
