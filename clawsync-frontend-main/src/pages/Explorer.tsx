import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, List, Lock, Unlock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/explorer/Breadcrumbs';
import { FileItem } from '@/components/explorer/FileItem';
import { SearchBar } from '@/components/explorer/SearchBar';
import { AccessRequestManager } from '@/components/explorer/AccessRequestManager';
import {
  useRootItems,
  useFolderContents,
  useSearchFiles,
  useTogglePermission,
  useToggleFolderTree,
} from '@/hooks/useSupabaseData';
import type { FilePermission } from '@/types/files';

export default function Explorer() {
  const [searchParams] = useSearchParams();
  const scope = searchParams.get('scope') || undefined;

  const [folderStack, setFolderStack] = useState<string[]>([]);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());

  const currentFolder = folderStack.length > 0 ? folderStack[folderStack.length - 1] : null;

  const { data: rootItems, isLoading: rootLoading } = useRootItems(scope);
  const { data: folderItems, isLoading: folderLoading } = useFolderContents(currentFolder);
  const { data: searchResults } = useSearchFiles(searchQuery);

  const togglePermission = useTogglePermission();
  const toggleFolderTree = useToggleFolderTree();

  const items = useMemo(() => {
    if (searchQuery.length >= 2 && searchResults) return searchResults;
    if (currentFolder && folderItems) return folderItems;
    return rootItems || [];
  }, [searchQuery, searchResults, currentFolder, folderItems, rootItems]);

  const isLoading = rootLoading || folderLoading;

  const breadcrumbPath = useMemo(() => {
    return folderStack.map((p) => {
      const parts = p.split('\\');
      return parts[parts.length - 1] || p;
    });
  }, [folderStack]);

  const handleOpen = (file: FilePermission) => {
    if (file.is_directory) {
      setFolderStack((prev) => [...prev, file.file_path]);
      setSelectedFiles(new Set());
    }
  };

  const handleBreadcrumbNav = (index: number) => {
    if (index === -1) {
      setFolderStack([]);
    } else {
      setFolderStack((prev) => prev.slice(0, index + 1));
    }
    setSelectedFiles(new Set());
  };

  const handleToggleLock = (file: FilePermission) => {
    if (file.is_directory) {
      toggleFolderTree.mutate({ folderPath: file.file_path, lock: file.accessible });
    } else {
      togglePermission.mutate({ filePath: file.file_path, lock: file.accessible });
    }
  };

  const handleSelect = (file: FilePermission) => {
    setSelectedFiles((prev) => {
      const next = new Set(prev);
      if (next.has(file.file_path)) {
        next.delete(file.file_path);
      } else {
        next.add(file.file_path);
      }
      return next;
    });
  };

  const handleBulkLock = (lock: boolean) => {
    selectedFiles.forEach((path) => {
      const file = items.find((f) => f.file_path === path);
      if (file) {
        if (file.is_directory) {
          toggleFolderTree.mutate({ folderPath: path, lock });
        } else {
          togglePermission.mutate({ filePath: path, lock });
        }
      }
    });
    setSelectedFiles(new Set());
  };

  // Sort: folders first, then alphabetically
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      if (a.is_directory !== b.is_directory) return a.is_directory ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [items]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight font-mono">
            File Explorer{scope ? ` — ${scope}` : ''}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar onSearch={setSearchQuery} />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setView(view === 'grid' ? 'list' : 'grid')}
            className="h-9 w-9 shrink-0"
          >
            {view === 'grid' ? <List className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Breadcrumbs */}
      {!searchQuery && <Breadcrumbs path={breadcrumbPath} onNavigate={handleBreadcrumbNav} />}

      {/* Bulk actions */}
      {selectedFiles.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-3 glass rounded-lg"
        >
          <span className="text-sm text-muted-foreground">{selectedFiles.size} selected</span>
          <Button size="sm" variant="destructive" onClick={() => handleBulkLock(true)} className="gap-1.5">
            <Lock className="h-3.5 w-3.5" /> Lock All
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleBulkLock(false)} className="gap-1.5">
            <Unlock className="h-3.5 w-3.5" /> Unlock All
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setSelectedFiles(new Set())}>
            Clear
          </Button>
        </motion.div>
      )}

      {/* File listing */}
      {isLoading ? (
        <div className={view === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3' : 'space-y-1'}>
          {[...Array(12)].map((_, i) => (
            <div key={i} className={`bg-secondary/30 rounded-xl animate-pulse ${view === 'grid' ? 'h-32' : 'h-10'}`} />
          ))}
        </div>
      ) : sortedItems.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground">No files found</p>
        </div>
      ) : (
        <div className={view === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3' : 'space-y-1'}>
          <AnimatePresence mode="popLayout">
            {sortedItems.map((file) => (
              <FileItem
                key={file.file_path}
                file={file}
                view={view}
                onOpen={handleOpen}
                onToggleLock={handleToggleLock}
                isToggling={togglePermission.isPending || toggleFolderTree.isPending}
                selected={selectedFiles.has(file.file_path)}
                onSelect={handleSelect}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
      <AccessRequestManager />
    </motion.div>
  );
}
