import { CardIcon, TrendIcon, WalletIcon } from "./icons";

export type Tile = { value: string; label: string; tint: string; icon: "wallet" | "card" | "trend" };

export default function Tiles({ items }: { items: Tile[] }) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {items.map((tile, i) => {
        const Icon = tile.icon === "card" ? CardIcon : tile.icon === "trend" ? TrendIcon : WalletIcon;
        return (
          <div
            key={tile.label}
            className={`animate-rise rounded-[24px] ${tile.tint} p-3.5`}
            style={{ animationDelay: `${80 + i * 60}ms` }}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/70 text-[#1F6B4A]">
              <Icon className="h-3.5 w-3.5" />
            </span>
            <p className="tabular mt-4 text-[21px] font-semibold leading-none tracking-[-0.04em]">
              {tile.value}
            </p>
            <p className="mt-1 text-[10px] font-medium text-ink/45">{tile.label}</p>
          </div>
        );
      })}
    </div>
  );
}
