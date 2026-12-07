import { Persona } from "@/lib/personas";

export function Avatar({ persona, size = 44, className = "" }: { persona: Persona; size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${persona.tint} ${persona.ink} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <span className="text-[13px] font-bold tracking-[-0.02em]">{persona.initials}</span>
    </span>
  );
}
