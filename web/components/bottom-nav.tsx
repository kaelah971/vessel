"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Persona } from "@/lib/personas";
import { ActivityIcon, HomeIcon, PlusIcon, ShieldIcon, UserIcon } from "./icons";

const ITEMS = [
  { href: "/app", label: "Home", Icon: HomeIcon },
  { href: "/app/activity", label: "Activity", Icon: ActivityIcon },
  { href: "/app/rules", label: "Rules", Icon: ShieldIcon },
  { href: "/who", label: "You", Icon: UserIcon },
];

export default function BottomNav({ persona }: { persona: Persona }) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/app") return pathname === "/app";
    return pathname.startsWith(href);
  }

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-4 left-1/2 z-40 w-[min(420px,calc(100vw-2rem))] -translate-x-1/2"
    >
      <div className="relative flex h-[68px] items-center justify-between rounded-full border border-white/60 bg-white/90 px-2 shadow-nav backdrop-blur-xl">
        <div className="grid w-full grid-cols-5 items-center">
          {ITEMS.slice(0, 2).map(({ href, label, Icon }) => (
            <NavItem key={href} href={href} label={label} Icon={Icon} active={isActive(href)} />
          ))}

          <div aria-hidden className="h-10" />

          {ITEMS.slice(2).map(({ href, label, Icon }) => (
            <NavItem key={href} href={href} label={label} Icon={Icon} active={isActive(href)} />
          ))}
        </div>

        {persona.center.action === "spend" ? (
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("vessel:spend"))}
            aria-label={persona.center.label}
            className="focus-ring absolute left-1/2 top-1/2 flex h-[62px] w-[62px] -translate-x-1/2 -translate-y-[62%] items-center justify-center rounded-full bg-forest text-lime shadow-[0_16px_30px_-10px_rgba(8,23,15,0.6)] ring-[6px] ring-[#F1F1EC] transition active:scale-95"
          >
            <PlusIcon className="h-7 w-7" strokeWidth={2.2} />
          </button>
        ) : (
          <Link
            href={persona.center.href ?? "/app"}
            aria-label={persona.center.label}
            className="focus-ring absolute left-1/2 top-1/2 flex h-[62px] w-[62px] -translate-x-1/2 -translate-y-[62%] items-center justify-center rounded-full bg-forest text-lime shadow-[0_16px_30px_-10px_rgba(8,23,15,0.6)] ring-[6px] ring-[#F1F1EC] transition active:scale-95"
          >
            <PlusIcon className="h-7 w-7" strokeWidth={2.2} />
          </Link>
        )}
      </div>
    </nav>
  );
}

function NavItem({
  href,
  label,
  Icon,
  active,
}: {
  href: string;
  label: string;
  Icon: (props: { className?: string }) => React.ReactElement;
  active: boolean;
}) {
  return (
    <Link href={href} aria-label={label} className="focus-ring flex flex-col items-center gap-1 rounded-full py-2">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
          active ? "bg-forest text-white" : "text-ink/55"
        }`}
      >
        <Icon className="h-[21px] w-[21px]" />
      </span>
      <span className={`text-[9px] font-semibold tracking-wide ${active ? "text-ink" : "text-ink/45"}`}>{label}</span>
    </Link>
  );
}
