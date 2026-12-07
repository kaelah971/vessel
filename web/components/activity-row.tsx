import { CheckIcon, ClockIcon, ReturnIcon, ArrowDownLeft, ArrowUpRight, CardIcon, WalletIcon } from "./icons";

export type RowTone = "success" | "pending" | "neutral" | "danger";

const toneClass: Record<RowTone, string> = {
  success: "bg-mint text-[#1F6B4A]",
  pending: "bg-[#FBEEDB] text-[#9A6118]",
  neutral: "bg-ink/[0.05] text-ink/60",
  danger: "bg-[#FBE3E1] text-[#9B3A32]",
};

function pickIcon(kind: string) {
  if (kind === "refusal" || kind === "approval") return ClockIcon;
  if (kind === "payout" || kind === "settlement") return ArrowDownLeft;
  if (kind === "funding") return WalletIcon;
  if (kind === "conversion" || kind === "session") return ArrowUpRight;
  return CardIcon;
}

export default function ActivityRow({
  title,
  sub,
  amount,
  amountNote,
  tone = "neutral",
  kind = "payment",
  glyph,
  href,
  last,
}: {
  title: string;
  sub: string;
  amount?: string | null;
  amountNote?: string;
  tone?: RowTone;
  kind?: string;
  glyph?: "check" | "return";
  href?: string | null;
  last?: boolean;
}) {
  const Icon = glyph === "check" ? CheckIcon : glyph === "return" ? ReturnIcon : pickIcon(kind);

  const body = (
    <div className={`flex items-center gap-3 py-3.5 ${last ? "" : "border-b border-line"}`}>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${toneClass[tone]}`}>
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold tracking-[-0.01em]">{title}</p>
        <p className="truncate text-[12px] text-ink/45">{sub}</p>
      </div>
      {amount && (
        <div className="shrink-0 text-right">
          <p className="tabular text-[14px] font-semibold">{amount}</p>
          {amountNote && <p className="text-[10px] text-ink/35">{amountNote}</p>}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <a href={href} className="focus-ring -mx-2 block rounded-2xl px-2 transition hover:bg-ink/[0.02]">
        {body}
      </a>
    );
  }
  return body;
}
