import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { FilePermission, SystemStatus, AuditLogEntry, FileStatistics } from '@/types/files';

export function useSystemStatus() {
  return useQuery<SystemStatus | null>({
    queryKey: ['system-status'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_status')
        .select('*')
        .eq('service_name', 'ClawGatekeeper')
        .single();
      if (error) throw error;
      return data;
    },
    refetchInterval: 10000,
  });
}

export function useFileStatistics() {
  return useQuery<FileStatistics>({
    queryKey: ['file-statistics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('file_statistics')
        .select('*')
        .single();
      if (error) throw error;
      return data;
    },
  });
}

export function useRootItems(scope?: string) {
  return useQuery<FilePermission[]>({
    queryKey: ['root-items', scope],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_root_items', {
        p_scope: scope || null,
      });
      if (error) throw error;
      return data || [];
    },
  });
}

export function useFolderContents(folderPath: string | null) {
  return useQuery<FilePermission[]>({
    queryKey: ['folder-contents', folderPath],
    queryFn: async () => {
      if (!folderPath) return [];
      const { data, error } = await supabase.rpc('get_folder_contents', {
        p_parent_path: folderPath,
      });
      if (error) throw error;
      return data || [];
    },
    enabled: !!folderPath,
  });
}

export function useSearchFiles(query: string) {
  return useQuery<FilePermission[]>({
    queryKey: ['search-files', query],
    queryFn: async () => {
      if (!query || query.length < 2) return [];
      const { data, error } = await supabase.rpc('search_files', {
        p_search_term: query,
      });
      if (error) throw error;
      return data || [];
    },
    enabled: query.length >= 2,
  });
}

export function useTogglePermission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ filePath, lock }: { filePath: string; lock: boolean }) => {
      const { data, error } = await supabase.rpc('toggle_file_permission', {
        p_file_path: filePath,
        p_lock: lock,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['root-items'] });
      queryClient.invalidateQueries({ queryKey: ['folder-contents'] });
      queryClient.invalidateQueries({ queryKey: ['file-statistics'] });
      queryClient.invalidateQueries({ queryKey: ['search-files'] });
    },
  });
}

export function useToggleFolderTree() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ folderPath, lock }: { folderPath: string; lock: boolean }) => {
      const { data, error } = await supabase.rpc('toggle_folder_tree', {
        p_folder_path: folderPath,
        p_lock: lock,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['root-items'] });
      queryClient.invalidateQueries({ queryKey: ['folder-contents'] });
      queryClient.invalidateQueries({ queryKey: ['file-statistics'] });
    },
  });
}

export function useAuditLog(limit = 50) {
  return useQuery<AuditLogEntry[]>({
    queryKey: ['audit-log', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('permission_audit_log')
        .select('*')
        .order('changed_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data || [];
    },
  });
}

export function useRealtimeSubscription() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('file-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'file_permissions' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['root-items'] });
          queryClient.invalidateQueries({ queryKey: ['folder-contents'] });
          queryClient.invalidateQueries({ queryKey: ['file-statistics'] });
          queryClient.invalidateQueries({ queryKey: ['search-files'] });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'system_status' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['system-status'] });
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'permission_audit_log' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['audit-log'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
