import { motion } from 'framer-motion';
import { useFileStatistics } from '@/hooks/useSupabaseData';
import { File, FolderClosed, Lock, Unlock } from 'lucide-react';

const cards = [
  { key: 'total_files', label: 'Total Files', icon: File, color: 'text-primary' },
  { key: 'total_folders', label: 'Folders', icon: FolderClosed, color: 'text-primary' },
  { key: 'locked_files', label: 'Locked', icon: Lock, color: 'text-destructive' },
  { key: 'unlocked_files', label: 'Unlocked', icon: Unlock, color: 'text-success' },
] as const;

export function StatsCards() {
  const { data: stats, isLoading } = useFileStatistics();

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card, i) => (
        <motion.div
          key={card.key}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="glass rounded-xl p-4"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-secondary ${card.color}`}>
              <card.icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-2xl font-bold font-mono">
                {isLoading ? '—' : stats?.[card.key] ?? 0}
              </p>
              <p className="text-xs text-muted-foreground">{card.label}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
