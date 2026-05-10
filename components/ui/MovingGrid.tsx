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
      <div
        className="absolute inset-0 h-[200%] w-[200%] animate-grid-movement"
        style={{
          backgroundImage: `
            linear-gradient(to right, ${strokeColor} ${strokeWidth}px, transparent ${strokeWidth}px),
            linear-gradient(to bottom, ${strokeColor} ${strokeWidth}px, transparent ${strokeWidth}px)
          `,
          backgroundSize: `${gridSize}px ${gridSize}px`,
          opacity: strokeOpacity,
          transform: "translate(-25%, -25%)",
        }}
      />
      {/* Radial fade for the edges */}
      <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
    </div>
  );
}
