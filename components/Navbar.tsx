import Link from 'next/link';
import { ScanEye } from 'lucide-react';
import BugReportButton from '@/components/ui/BugReportButton';
import GithubStar from '@/components/ui/GithubStar';

export default function Navbar() {
  return (
    <nav className="w-full sticky top-0 z-50 bg-background/85 backdrop-blur-md border-b border-border/60 transition-all duration-300">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg group-hover:scale-105 transition-transform duration-300 shadow-sm">
            <ScanEye className="w-5 h-5" />
          </div>
          <span className="font-bold text-foreground tracking-tight text-lg">
            Digital Vision
          </span>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <BugReportButton />
          <GithubStar />
        </div>
      </div>
    </nav>
  );
}
