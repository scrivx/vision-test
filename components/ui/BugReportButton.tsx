import { Bug } from 'lucide-react';

export default function BugReportButton() {
  return (
    <a
      href="https://github.com/scrivx/digital-vision/issues/new"
      target="_blank"
      rel="noopener noreferrer"
      title="Reportar un bug en GitHub"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground border border-border hover:border-foreground/20 bg-card hover:bg-secondary px-2.5 py-1.5 rounded-lg transition-all duration-200 shrink-0"
    >
      <Bug className="w-4 h-4" />
      <span className="hidden sm:inline">Reportar bug</span>
    </a>
  );
} 
