import { cn } from "@/lib/utils";

export function TrendScoreBar({ value }: { value: number | null | undefined }) {
  const v = value == null ? 0 : Math.min(100, Math.max(0, value));
  const tone =
    v >= 70 ? "bg-emerald-500" : v >= 40 ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>趋势分</span>
        <span className="font-medium text-foreground">{v}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", tone)}
          style={{ width: `${v}%` }}
        />
      </div>
    </div>
  );
}
