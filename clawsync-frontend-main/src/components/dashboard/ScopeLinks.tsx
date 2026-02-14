import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Download, Monitor, Image, Video } from 'lucide-react';

const scopes = [
  { name: 'Documents', icon: FileText, gradient: 'from-blue-500/10 to-cyan-500/10' },
  { name: 'Downloads', icon: Download, gradient: 'from-emerald-500/10 to-teal-500/10' },
  { name: 'Desktop', icon: Monitor, gradient: 'from-violet-500/10 to-purple-500/10' },
  { name: 'Pictures', icon: Image, gradient: 'from-amber-500/10 to-orange-500/10' },
  { name: 'Videos', icon: Video, gradient: 'from-rose-500/10 to-pink-500/10' },
];

export function ScopeLinks() {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {scopes.map((scope, i) => (
        <motion.button
          key={scope.name}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.05 }}
          onClick={() => navigate(`/explorer?scope=${scope.name}`)}
          className={`glass rounded-xl p-4 flex flex-col items-center gap-3 hover:border-primary/30 transition-all group cursor-pointer bg-gradient-to-br ${scope.gradient}`}
        >
          <scope.icon className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
          <span className="text-xs font-medium">{scope.name}</span>
        </motion.button>
      ))}
    </div>
  );
}
