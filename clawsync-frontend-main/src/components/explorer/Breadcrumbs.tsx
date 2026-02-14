import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbsProps {
  path: string[];
  onNavigate: (index: number) => void;
}

export function Breadcrumbs({ path, onNavigate }: BreadcrumbsProps) {
  return (
    <nav className="flex items-center gap-1 text-sm overflow-x-auto py-1">
      <button
        onClick={() => onNavigate(-1)}
        className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors shrink-0"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Root</span>
      </button>
      {path.map((segment, i) => (
        <span key={i} className="flex items-center gap-1 shrink-0">
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
          <button
            onClick={() => onNavigate(i)}
            className={`hover:text-foreground transition-colors ${
              i === path.length - 1 ? 'text-foreground font-medium' : 'text-muted-foreground'
            }`}
          >
            {segment}
          </button>
        </span>
      ))}
    </nav>
  );
}
