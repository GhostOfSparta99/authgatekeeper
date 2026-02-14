import { motion } from 'framer-motion';
import { StatusRing } from '@/components/dashboard/StatusRing';
import { StatsCards } from '@/components/dashboard/StatsCards';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { ScopeLinks } from '@/components/dashboard/ScopeLinks';

export default function Dashboard() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-6xl mx-auto"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-mono">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Monitor your file access control system</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <StatusRing />
        </div>
        <div className="lg:col-span-2 space-y-6">
          <StatsCards />
          <ScopeLinks />
        </div>
      </div>

      <RecentActivity />
    </motion.div>
  );
}
