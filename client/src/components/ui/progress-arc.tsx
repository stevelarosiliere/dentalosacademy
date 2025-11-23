import { cn } from "@/lib/utils";

interface ProgressArcProps {
  size?: number;
  stroke?: string;
  strokeWidth?: number;
  complete: number;
  max: number;
  label: string;
  className?: string;
}

export function ProgressArc({
  size = 200,
  stroke = "currentColor",
  strokeWidth = 20,
  complete,
  max,
  label,
  className
}: ProgressArcProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progressPercent = Math.min(1, complete / max);
  const dashOffset = circumference * (1 - progressPercent);

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="opacity-10"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-in-out"
        />
      </svg>
      <div className="text-center">
        <div className="text-2xl font-bold">
          {complete.toLocaleString()} / {max.toLocaleString()}
        </div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}
