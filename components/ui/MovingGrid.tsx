import { cn } from "@/lib/utils";

interface MovingGridProps {
  className?: string;
  gridSize?: number;
  strokeWidth?: number;
  strokeOpacity?: number;
  strokeColor?: string;
}

export default function MovingGrid({
  className,
  gridSize = 40,
  strokeWidth = 1,
  strokeOpacity = 0.12,
  strokeColor = "rgba(45, 96, 122, 0.35)",
}: MovingGridProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden",
        className
      )}
    >
      <svg
        className="absolute inset-0 h-[200%] w-[200%] animate-grid-movement"
        viewBox="0 0 200 200"
        preserveAspectRatio="none"
        style={{ opacity: strokeOpacity, transform: 'translate(-25%, -25%)' }}
        aria-hidden="true"
      >
        <defs>
          <pattern id="moving-grid-pattern" width={gridSize} height={gridSize} patternUnits="userSpaceOnUse">
            <path d={`M ${gridSize} 0 L 0 0 0 ${gridSize}`} fill="none" stroke={strokeColor} strokeWidth={strokeWidth} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#moving-grid-pattern)" />
      </svg>
      <div className="absolute inset-0 bg-background/55" />
    </div>
  );
}
