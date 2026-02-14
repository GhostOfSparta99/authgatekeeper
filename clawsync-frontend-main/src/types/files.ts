export interface FilePermission {
  id: number;
  file_path: string;
  scope: string;
  is_directory: boolean;
  accessible: boolean;    // DB Column: accessible (true = unlocked)
  file_size: number | null;
  last_modified: string | null;
  created_at: string;
  updated_at: string;
  parent_path: string | null;
  name: string;           // DB Column: name
  depth: number;
}

export interface SystemStatus {
  id: number;
  service_name: string;
  service_online: boolean;
  last_seen: string;
}

export interface AuditLogEntry {
  id: number;
  file_path: string;
  action: string;
  old_value: boolean | null;
  new_value: boolean | null;
  changed_at: string;
  scope: string | null;
}

export interface FileStatistics {
  total_files: number;
  total_folders: number;
  locked_files: number;
  unlocked_files: number;
}

export type Scope = 'Documents' | 'Downloads' | 'Desktop' | 'Pictures' | 'Videos';

export const SCOPES: { name: Scope; icon: string }[] = [
  { name: 'Documents', icon: 'FileText' },
  { name: 'Downloads', icon: 'Download' },
  { name: 'Desktop', icon: 'Monitor' },
  { name: 'Pictures', icon: 'Image' },
  { name: 'Videos', icon: 'Video' },
];
