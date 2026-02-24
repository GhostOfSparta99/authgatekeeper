import { motion } from 'framer-motion';
import {
  Folder, File, Lock, Unlock, FileText, FileImage,
  FileVideo, FileAudio, FileCode, FileArchive, FileSpreadsheet
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { FilePermission } from '@/types/files';

const extensionIcons: Record<string, typeof File> = {
  txt: FileText, doc: FileText, docx: FileText, pdf: FileText, md: FileText,
  jpg: FileImage, jpeg: FileImage, png: FileImage, gif: FileImage, svg: FileImage, webp: FileImage, bmp: FileImage,
  mp4: FileVideo, avi: FileVideo, mkv: FileVideo, mov: FileVideo, wmv: FileVideo,
  mp3: FileAudio, wav: FileAudio, flac: FileAudio, ogg: FileAudio,
  js: FileCode, ts: FileCode, py: FileCode, cpp: FileCode, h: FileCode, java: FileCode, html: FileCode, css: FileCode,
  zip: FileArchive, rar: FileArchive, '7z': FileArchive, tar: FileArchive, gz: FileArchive,
  xls: FileSpreadsheet, xlsx: FileSpreadsheet, csv: FileSpreadsheet,
};

function getFileIcon(file: FilePermission) {
  if (file.is_directory) return Folder;
  const ext = file.file_name.split('.').pop()?.toLowerCase() || '';
  return extensionIcons[ext] || File;
}

function formatSize(bytes: number | null): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${(bytes / 1073741824).toFixed(1)} GB`;
}

interface FileItemProps {
  file: FilePermission;
  view: 'grid' | 'list';
  onOpen: (file: FilePermission) => void;
  onToggleLock: (file: FilePermission) => void;
  isToggling?: boolean;
  selected?: boolean;
  onSelect?: (file: FilePermission) => void;
}

export function FileItem({ file, view, onOpen, onToggleLock, isToggling, selected, onSelect }: FileItemProps) {
  const Icon = getFileIcon(file);
  const isLocked = file.is_locked;

  if (view === 'grid') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`glass rounded-xl p-4 flex flex-col items-center gap-3 cursor-pointer group hover:border-primary/30 transition-all relative ${
          selected ? 'border-primary/50 bg-primary/5' : ''
        }`}
        onClick={() => file.is_directory ? onOpen(file) : onSelect?.(file)}
        onDoubleClick={() => file.is_directory && onOpen(file)}
      >
        {/* Lock indicator */}
        <div className="absolute top-2 right-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => { e.stopPropagation(); onToggleLock(file); }}
            disabled={isToggling}
          >
            {isLocked ? (
              <Lock className="h-3.5 w-3.5 text-destructive" />
            ) : (
              <Unlock className="h-3.5 w-3.5 text-success" />
            )}
          </Button>
        </div>

        <div className={`p-3 rounded-xl ${
          isLocked ? 'bg-destructive/10' : file.is_directory ? 'bg-primary/10' : 'bg-secondary'
        }`}>
          <Icon className={`h-8 w-8 ${
            isLocked ? 'text-destructive' : file.is_directory ? 'text-primary' : 'text-muted-foreground'
          }`} />
        </div>

        <div className="text-center w-full">
          <p className="text-xs font-medium truncate">{file.file_name}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {file.is_directory ? 'Folder' : formatSize(file.file_size)}
          </p>
        </div>

        {/* Lock status dot */}
        <div className={`absolute top-2 left-2 w-2 h-2 rounded-full ${
          isLocked ? 'bg-destructive animate-pulse-glow' : 'bg-success'
        }`} />
      </motion.div>
    );
  }

  // List view
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      className={`flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer group ${
        selected ? 'bg-primary/5 border border-primary/20' : ''
      }`}
      onClick={() => file.is_directory ? onOpen(file) : onSelect?.(file)}
    >
      <div className={`w-2 h-2 rounded-full shrink-0 ${
        isLocked ? 'bg-destructive' : 'bg-success'
      }`} />

      <Icon className={`h-4 w-4 shrink-0 ${
        file.is_directory ? 'text-primary' : 'text-muted-foreground'
      }`} />

      <span className="text-sm flex-1 truncate font-mono">{file.file_name}</span>

      <span className="text-xs text-muted-foreground hidden sm:block w-20 text-right">
        {file.is_directory ? 'Folder' : formatSize(file.file_size)}
      </span>

      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
        onClick={(e) => { e.stopPropagation(); onToggleLock(file); }}
        disabled={isToggling}
      >
        {isLocked ? (
          <Lock className="h-3.5 w-3.5 text-destructive" />
        ) : (
          <Unlock className="h-3.5 w-3.5 text-success" />
        )}
      </Button>
    </motion.div>
  );
}
