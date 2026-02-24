import { motion } from 'framer-motion';
import { useSystemStatus } from '@/hooks/useSupabaseData';
import { Wifi, WifiOff } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function StatusRing() {
  const { data: status, isLoading } = useSystemStatus();

  const isOnline = status?.is_online ?? false;
  const lastHeartbeat = status?.last_heartbeat
    ? formatDistanceToNow(new Date(status.last_heartbeat), { addSuffix: true })
    : 'Unknown';

  return (
    <div className="glass rounded-xl p-6 flex flex-col items-center gap-4">
      <div className="relative flex items-center justify-center">
        {/* Outer ring */}
        <svg className="w-28 h-28" viewBox="0 0 120 120">
          <circle
            cx="60" cy="60" r="52"
            fill="none"
            strokeWidth="4"
            className="stroke-border"
          />
          <motion.circle
            cx="60" cy="60" r="52"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            className={isOnline ? 'stroke-success' : 'stroke-destructive'}
            strokeDasharray={`${2 * Math.PI * 52}`}
            initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
            animate={{ strokeDashoffset: isOnline ? 0 : 2 * Math.PI * 52 * 0.7 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            transform="rotate(-90 60 60)"
          />
        </svg>
        {/* Center icon */}
        <div className={`absolute flex items-center justify-center w-16 h-16 rounded-full ${
          isOnline ? 'bg-success/10 glow-success' : 'bg-destructive/10 glow-destructive'
        }`}>
          {isOnline ? (
            <Wifi className="h-7 w-7 text-success" />
          ) : (
            <WifiOff className="h-7 w-7 text-destructive" />
          )}
        </div>
      </div>

      <div className="text-center">
        <p className="text-sm font-semibold">
          {isLoading ? 'Checking...' : isOnline ? 'Service Online' : 'Service Offline'}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Last heartbeat: {isLoading ? '...' : lastHeartbeat}
        </p>
      </div>
    </div>
  );
}
