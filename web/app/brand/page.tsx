import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft } from "@/components/icons";

export const metadata: Metadata = {
  title: "Vessel brand kit",
  description: "Download the Vessel mark, wordmark, lockups, app icons and brand sheet.",
};

const file = (name: string) => `/api/download/brand?file=${encodeURIComponent(name)}`;

function DownloadLink({
  href,
  children,
  primary,
}: {
  href: string;
  children: React.ReactNode;
  primary?: boolean;
}) {
  return (
    <a
      href={href}
      download
      className={
        primary
          ? "focus-ring flex items-center justify-center rounded-full bg-lime px-4 py-3 text-[11px] font-semibold text-forest transition hover:bg-[#d7ff85] active:scale-[0.99]"
          : "focus-ring flex items-center justify-center rounded-full bg-white px-4 py-3 text-[11px] font-semibold text-ink/70 ring-1 ring-black/[0.06] transition active:scale-[0.99]"
      }
    >
      {children}
    </a>
  );
}

export default function BrandPage() {
  return (
    <div className="studio min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-paper px-5 pb-16 pt-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            brand kit
          </span>
        </div>

        <div className="pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">Vessel identity</p>
          <h1 className="mt-2 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em]">
            The mark,
            <br />
            the word, the kit.
          </h1>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink/50">
            Save the mark, wordmark and horizontal lockup. SVG for design tools, PNG for decks, ZIP for
            everything.
          </p>
        </div>

        <section className="mt-6 overflow-hidden rounded-[26px] bg-forest text-white shadow-[0_18px_40px_-28px_rgba(8,23,15,0.7)]">
          <Image
            src="/brand/vessel-brand-sheet.png"
            alt="Vessel brand sheet"
            width={1600}
            height={1000}
            className="h-auto w-full"
          />
          <div className="p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-lime/70">Full kit</p>
            <p className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">Every file, one ZIP.</p>
            <p className="mt-1 text-[11px] text-white/45">Mark · wordmark · lockups · app icons · brand sheet</p>
            <div className="mt-3">
              <DownloadLink href={file("vessel-brand-kit.zip")} primary>
                Download ZIP · 265 KB
              </DownloadLink>
            </div>
          </div>
        </section>

        <section className="mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">The mark</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="flex aspect-square items-center justify-center rounded-[20px] bg-paper">
              <Image src="/brand/vessel-mark-512.png" alt="Vessel mark on paper" width={120} height={120} />
            </div>
            <div className="flex aspect-square items-center justify-center rounded-[20px] bg-forest">
              <Image src="/brand/vessel-mark-512.png" alt="Vessel mark on forest" width={120} height={120} />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <DownloadLink href={file("vessel-mark.svg")}>SVG</DownloadLink>
            <DownloadLink href={file("vessel-mark-1024.png")}>PNG · 1024</DownloadLink>
          </div>
        </section>

        <section className="mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Lockups</p>
          <div className="mt-3 overflow-hidden rounded-[20px] bg-forest p-4">
            <Image
              src="/brand/vessel-lockup-white-2400.png"
              alt="Vessel white lockup"
              width={1000}
              height={320}
              className="h-auto w-full"
            />
          </div>
          <div className="mt-2 overflow-hidden rounded-[20px] bg-paper p-4 ring-1 ring-black/[0.04]">
            <Image
              src="/brand/vessel-lockup-dark-2400.png"
              alt="Vessel dark lockup"
              width={1000}
              height={320}
              className="h-auto w-full"
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <DownloadLink href={file("vessel-lockup-white.svg")}>White SVG</DownloadLink>
            <DownloadLink href={file("vessel-lockup-dark.svg")}>Dark SVG</DownloadLink>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <DownloadLink href={file("vessel-lockup-white-2400.png")}>White PNG</DownloadLink>
            <DownloadLink href={file("vessel-lockup-dark-2400.png")}>Dark PNG</DownloadLink>
          </div>
        </section>

        <section className="mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">App icon</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="overflow-hidden rounded-[20px] bg-forest">
              <Image
                src="/brand/vessel-app-icon-dark-1024.png"
                alt="Vessel app icon, dark"
                width={1024}
                height={1024}
                className="h-auto w-full"
              />
            </div>
            <div className="overflow-hidden rounded-[20px] bg-lime">
              <Image
                src="/brand/vessel-app-icon-lime-1024.png"
                alt="Vessel app icon, lime"
                width={1024}
                height={1024}
                className="h-auto w-full"
              />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <DownloadLink href={file("vessel-app-icon-dark-1024.png")}>Dark PNG</DownloadLink>
            <DownloadLink href={file("vessel-app-icon-lime-1024.png")}>Lime PNG</DownloadLink>
          </div>
        </section>

        <section className="mt-3 rounded-[26px] bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)] ring-1 ring-black/[0.04]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40">Colors</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-[10px] font-semibold">
            <div className="rounded-2xl bg-lime p-3 text-forest">
              #C9F86A
              <span className="mt-1 block text-[9px] font-medium opacity-60">Lime</span>
            </div>
            <div className="rounded-2xl bg-forest p-3 text-white">
              #08170F
              <span className="mt-1 block text-[9px] font-medium opacity-50">Forest</span>
            </div>
            <div className="rounded-2xl bg-paper p-3 text-forest ring-1 ring-black/[0.06]">
              #F1F1EC
              <span className="mt-1 block text-[9px] font-medium opacity-60">Paper</span>
            </div>
          </div>
        </section>

        <div className="mt-3 rounded-[22px] bg-mint/60 p-4 text-[11px] leading-relaxed text-[#1F6B4A]">
          <p className="font-semibold">On iPhone</p>
          <p className="mt-1 opacity-80">
            If this opened inside X or Instagram, tap the share menu and choose{" "}
            <span className="font-semibold">Open in Safari</span> or{" "}
            <span className="font-semibold">Open in Chrome</span> first. Then tap a download and choose{" "}
            <span className="font-semibold">Save to Files</span>.
          </p>
        </div>

        <p className="mt-4 text-center text-[10px] leading-relaxed text-ink/35">
          Keep clear space around the mark. Do not crop, stretch or recolor it. The dark inner square is part
          of the mark.
        </p>
      </div>
    </div>
  );
}
