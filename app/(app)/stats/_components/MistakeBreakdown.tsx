export default function MistakeBreakdown({
  data,
}: {
  data: { tag: string; count: number }[];
}) {
  if (data.length === 0) return null;
  const max = data[0].count;

  return (
    <div className="bg-card border border-border rounded-lg px-4 pt-4 pb-3 mb-4">
      <div className="text-[15px] tracking-[0.15em] text-muted-foreground mb-3">
        MISTAKE PATTERNS
      </div>
      {data.map(({ tag, count }) => (
        <div key={tag} className="mb-2 last:mb-0">
          <div className="flex justify-between text-[13px] mb-1">
            <span className="text-card-foreground">{tag}</span>
            <span className="text-muted-foreground">
              {count} time{count === 1 ? "" : "s"}
            </span>
          </div>
          <div className="h-[6px] bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-warning rounded-full"
              style={{ width: `${(count / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
