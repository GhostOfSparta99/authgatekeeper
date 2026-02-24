import { useAuditLog } from '@/hooks/useSupabaseData';
import { Lock, Unlock, Plus, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const actionIcons: Record<string, { icon: typeof Lock; className: string }> = {
  locked: { icon: Lock, className: 'text-destructive' },
  unlocked: { icon: Unlock, className: 'text-success' },
  created: { icon: Plus, className: 'text-primary' },
  deleted: { icon: Trash2, className: 'text-muted-foreground' },
};

export function RecentActivity() {
  const { data: logs, isLoading } = useAuditLog(10);

  return (
    <div className="glass rounded-xl p-5">
      <h3 className="text-sm font-semibold mb-4">Recent Activity</h3>
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 bg-secondary/50 rounded animate-pulse" />
          ))}
        </div>
      ) : !logs?.length ? (
        <p className="text-sm text-muted-foreground text-center py-6">No recent activity</p>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {logs.map((entry) => {
            const config = actionIcons[entry.action] || actionIcons.created;
            const Icon = config.icon;
            const fileName = entry.file_path.split('\\').pop() || entry.file_path;

            return (
              <div key={entry.id} className="flex items-center gap-3 py-2 px-2 rounded-lg hover:bg-secondary/50 transition-colors">
                <div className={`p-1.5 rounded-md bg-secondary ${config.className}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate font-mono">{fileName}</p>
                  <p className="text-xs text-muted-foreground capitalize">{entry.action}</p>
                </div>
                <p className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatDistanceToNow(new Date(entry.changed_at), { addSuffix: true })}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
