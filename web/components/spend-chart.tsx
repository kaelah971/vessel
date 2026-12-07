"use client";

export type Category = {
  label: string;
  value: number;
  display: string;
  color: string;
  highlight?: boolean;
};

export default function SpendChart({
  categories,
  total,
  totalNote,
}: {
  categories: Category[];
  total: string;
  totalNote?: string;
}) {
  const max = Math.max(...categories.map((c) => c.value), 1);

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Total spent</p>
          <p className="tabular mt-1 text-[30px] font-semibold leading-none tracking-[-0.045em]">
            {total}
            <span className="ml-1 text-[11px] font-medium text-ink/35">cNGN</span>
          </p>
          {totalNote && <p className="mt-1 text-[10px] text-ink/35">{totalNote}</p>}
        </div>
        <span className="rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[10px] font-semibold text-ink/50">
          This period
        </span>
      </div>

      <div className="mt-6 flex h-[148px] items-end gap-2.5">
        {categories.map((c) => {
          const height = Math.max(5, (c.value / max) * 100);
          return (
            <div key={c.label} className="group relative flex h-full flex-1 flex-col justify-end">
              <div className="absolute inset-x-1.5 inset-y-0 rounded-[12px] hatch opacity-[0.35]" />
              {c.highlight && (
                <span className="absolute left-1/2 top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-forest px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm">
                  {c.display}
                </span>
              )}
              <div
                className="relative mx-auto w-[62%] origin-bottom rounded-[12px] transition-transform duration-300 group-hover:scale-y-[1.03]"
                style={{ height: `${height}%`, background: c.color }}
                title={`${c.label} · ${c.display}`}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex gap-2.5">
        {categories.map((c) => (
          <p key={c.label} className="flex-1 truncate text-center text-[9px] font-medium text-ink/40">
            {c.label}
          </p>
        ))}
      </div>
    </div>
  );
}
