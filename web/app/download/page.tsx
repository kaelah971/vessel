import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "@/components/icons";

export const metadata: Metadata = {
  title: "Download the Vessel demo",
  description: "Download the 3-minute Vessel walkthrough as an MP4.",
};

export default function DownloadPage() {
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
            download
          </span>
        </div>

        <div className="pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/40">Vessel demo</p>
          <h1 className="mt-2 text-[34px] font-semibold leading-[1.02] tracking-[-0.045em]">
            Take the
            <br />
            walkthrough with you.
          </h1>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink/50">
            3 minutes · 1280×720 · American female voiceover · captions
          </p>
        </div>

        <a
          href="/api/download/video"
          download
          className="focus-ring mt-6 flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-3.5 text-[13px] font-semibold text-lime transition active:scale-[0.99]"
        >
          Download MP4 · 5.8 MB
        </a>

        <div className="mt-3 rounded-[22px] bg-mint/60 p-4 text-[11px] leading-relaxed text-[#1F6B4A]">
          <p className="font-semibold">On iPhone</p>
          <p className="mt-1 opacity-80">
            If this opened inside X or Instagram, tap the share menu and choose{" "}
            <span className="font-semibold">Open in Safari</span> or{" "}
            <span className="font-semibold">Open in Chrome</span> first. Then tap Download MP4 and choose{" "}
            <span className="font-semibold">Save to Files</span>.
          </p>
        </div>

        <div className="mt-3 overflow-hidden rounded-[24px] bg-black shadow-[0_10px_30px_-24px_rgba(8,23,15,0.5)]">
          <video
            controls
            playsInline
            preload="metadata"
            poster="/screens/final/home-demo.png"
            className="aspect-video w-full"
          >
            <source src="/video/vessel-demo-3min.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="mt-3 flex gap-2">
          <a
            href="/video/vessel-demo-3min.mp4"
            target="_blank"
            rel="noreferrer"
            className="flex flex-1 items-center justify-center rounded-full bg-white px-4 py-3 text-[11px] font-semibold text-ink/70 ring-1 ring-black/[0.06]"
          >
            Play in browser
          </a>
          <a
            href="https://github.com/kaelah971/vessel"
            target="_blank"
            rel="noreferrer"
            className="flex flex-1 items-center justify-center rounded-full bg-white px-4 py-3 text-[11px] font-semibold text-ink/70 ring-1 ring-black/[0.06]"
          >
            View repo
          </a>
        </div>

        <p className="mt-4 text-center text-[10px] leading-relaxed text-ink/35">
          The video is a read-only walkthrough of the live on-chain demo. It does not send new transactions.
        </p>
      </div>
    </div>
  );
}
