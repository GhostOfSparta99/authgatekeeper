import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuditLog } from '@/hooks/useSupabaseData';
import { Lock, Unlock, Plus, Trash2, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow, format } from 'date-fns';

const actionConfig: Record<string, { icon: typeof Lock; className: string; label: string }> = {
  locked: { icon: Lock, className: 'text-destructive bg-destructive/10', label: 'Locked' },
  unlocked: { icon: Unlock, className: 'text-success bg-success/10', label: 'Unlocked' },
  created: { icon: Plus, className: 'text-primary bg-primary/10', label: 'Created' },
  deleted: { icon: Trash2, className: 'text-muted-foreground bg-muted', label: 'Deleted' },
};

const filters = ['all', 'locked', 'unlocked', 'created', 'deleted'] as const;

export default function ActivityLog() {
  const { data: logs, isLoading } = useAuditLog(200);
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all' ? logs : logs?.filter((l) => l.action === filter);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-mono">Activity Log</h1>
        <p className="text-sm text-muted-foreground mt-1">Full audit history of permission changes</p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="h-4 w-4 text-muted-foreground" />
        {filters.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? 'default' : 'outline'}
            onClick={() => setFilter(f)}
            className="capitalize h-8 text-xs"
          >
            {f}
          </Button>
        ))}
      </div>

      {/* Timeline */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-16 bg-secondary/30 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : !filtered?.length ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground">No activity found</p>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-[19px] top-0 bottom-0 w-px bg-border" />

          <div className="space-y-1">
            {filtered.map((entry, i) => {
              const config = actionConfig[entry.action] || actionConfig.created;
              const Icon = config.icon;
              const fileName = entry.file_path.split('\\').pop() || entry.file_path;

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.02, 0.5) }}
                  className="flex items-start gap-4 py-3 px-2 rounded-lg hover:bg-secondary/30 transition-colors relative"
                >
                  <div className={`p-1.5 rounded-lg shrink-0 relative z-10 ${config.className}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-mono truncate">{fileName}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {entry.scope && <span className="mr-2">{entry.scope}</span>}
                      <span className="capitalize font-medium">{config.label}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(entry.changed_at), { addSuffix: true })}
                    </p>
                    <p className="text-[10px] text-muted-foreground/60">
                      {format(new Date(entry.changed_at), 'MMM d, HH:mm')}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
