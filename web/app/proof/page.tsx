import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ShieldIcon } from "@/components/icons";

type ProofRow = {
  tag: string;
  title: string;
  detail: string;
  tx?: string;
  href?: string;
  status?: string;
};

const core: ProofRow[] = [
  {
    tag: "core",
    title: "Vessel deployed",
    detail: "Owner 0xcA97…CD56 · agent set to the Self-verified key",
    tx: "0x47bd1c76cbc255eff16e13ad92c906a2ef904676691d3661b140a5b2e17f3876",
  },
  {
    tag: "core",
    title: "Funded 220 cNGN",
    detail: "The balance the clean story runs on",
    tx: "0x2f0a80358fd5c5c24fe7f4b19cfa02497aa17ed5a0a67d5395da97559998c9db",
  },
  {
    tag: "core",
    title: "Domain spend · 20 cNGN",
    detail: "Inside the card: vendor allowlisted, under the cap",
    tx: "0x024651e619ae3d005d494e91d72db64363039da53c244b7afbc420fede719817",
  },
  {
    tag: "core",
    title: "Refused · 90 cNGN",
    detail: "OverCap: 90 against 60 remaining. Nothing moved.",
    tx: "0x023fc10aad576a1d4d2a43f5bace065cba59e3d6d9827bb883ed0d545f7c4d92",
  },
  {
    tag: "core",
    title: "Request opened",
    detail: "The agent asks the owner for approval",
    tx: "0x44129133c5782d639bfbcaad6070c1dffbae03124f0f7e3fbfb59af1fc59363d",
  },
  {
    tag: "core",
    title: "Owner approved",
    detail: "A second approval is impossible; the request is one-shot",
    tx: "0xd6ec847306671d8439f14897b7df9854edb2f9695c63dbb9f81872102ec6ade3",
  },
  {
    tag: "core",
    title: "Retry paid once",
    detail: "The only payment for that request",
    tx: "0xa6a52eaba08499fd51b645c59dba05352afd5385a574395b26db7248680080a1",
  },
  {
    tag: "core",
    title: "Payday · 30 cNGN",
    detail: "To Ines, outside the team",
    tx: "0xeaf961871b860835e1f1d44136944c454310f57f7842cf58849453a4a3895435",
  },
];

const thence: ProofRow[] = [
  {
    tag: "thence",
    title: "62 CELO → 2.968031 USDT",
    detail: "Fresh Textile FX CELO/USDT swap",
    tx: "0xea855d1c9f7d9988c46aec7f8cdf414596b8bbaff51ac12ca50a451bbadc570c",
  },
  {
    tag: "thence",
    title: "2.968031 USDT → 4,356.652494 cNGN",
    detail: "Fresh Textile FX USDT/cNGN swap",
    tx: "0xc56cd1eaf167b909a5e438673dda3ec516e5281cd48184166e0ae4c17c656d67",
  },
  {
    tag: "thence",
    title: "cNGN deposited into Thence studio",
    detail: "Vault 0xeAEC…6836",
    tx: "0x395b8344c83baec038ffb449cc77f535ebca0974f417389ee54e1db5a6d137e4",
  },
  {
    tag: "thence",
    title: "Card payment · 20 cNGN",
    detail: "Mike's card pays the allowlisted vendor",
    tx: "0x4efebfe1d4fe729b5dfe0535f5022e6b4309b847d3d6f1e9eb047f8728748599",
  },
  {
    tag: "thence",
    title: "Payday · 30 cNGN to Bright",
    detail: "Contractor paid outside the team",
    tx: "0xd048bafabf1f8bea5b134ce55b42067f3f6f23ebbdf526b0e16026fc4b3cbd02",
  },
  {
    tag: "thence",
    title: "Signed in → 20 cNGN card payment",
    detail: "One wallet sign-in, then the session authorised the spend",
    tx: "0x4e446b7537f7352fbdc7c2e4feab45411224357ac428fd6fbdc6d01075f2f905",
  },
  {
    tag: "thence",
    title: "90 cNGN refused → approved → retried",
    detail: "Request, owner approval and the single retry",
    tx: "0x32c6c7e4bcd494b60ebc7d72ec25327cdf4a048204b5171f7037b7a0c0c42f1e",
  },
];

const altana: ProofRow[] = [
  {
    tag: "altana",
    title: "Session A granted",
    detail: "Cap, contract allowlist and expiry",
    tx: "0x507817eaf0f988ca7114df37be4b1ade0a85784db5ab5d75b963a0a69904520c",
  },
  {
    tag: "altana",
    title: "Session A revoked",
    detail: "One transaction",
    tx: "0x523f26c22ba3a1807e0c6064232cf8b100878c7d8236e26166615de0eaeef1c3",
  },
  {
    tag: "altana",
    title: "250 cNGN refused",
    detail: "spend_limit_exceeded before broadcast",
    status: "no tx",
  },
  {
    tag: "altana",
    title: "Session B granted",
    detail: "200 cNGN/day · expires 12 Dec · left live for inspection",
    tx: "0x789107eb742a0adc47aa6482b87ee4b1fd0f9f56ec9b29b51bc43f3eb2d35089",
  },
];

const textile: ProofRow[] = [
  {
    tag: "textile",
    title: "1 USD₮ → 1,452.555189 cNGN",
    detail: "Tagged Textile FX swap on Celo mainnet",
    tx: "0xbde9d782676ce0a68005f85f9001c0d8bca599d873c0b98c3ab0d1a25216739c",
  },
  {
    tag: "textile",
    title: "cNGN deposited into the Vessel",
    detail: "The corridor funds the Vessel",
    tx: "0x16081e8088aa2afc449283e424bd5de1518f68035bb46fe33c97f296ad5d0db0",
  },
  {
    tag: "textile",
    title: "Payday to the external payee",
    detail: "cNGN reaches a recipient outside the team",
    tx: "0x1bf3faa312b48c663b036fd21b098f340d24f7df33ce56928ea65c9c4da0456d",
  },
];

const selfX402: ProofRow[] = [
  {
    tag: "self",
    title: "Unsigned agent → 401",
    detail: "self_agent_required · no price, no service",
    status: "no tx",
  },
  {
    tag: "self",
    title: "Self Agent ID 267 → 200",
    detail: "isVerified true · hasHumanProof true · passport strength 100",
    href: "https://github.com/kaelah971/vessel/blob/main/deployments/self-evidence.json",
  },
  {
    tag: "x402",
    title: "Airtel 50 NGN · 0.03763 USD₮",
    detail: "Real AbaPay bill settled by the x402 facilitator",
    tx: "0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f",
  },
];

const identity: ProofRow[] = [
  {
    tag: "celo",
    title: "ERC-8021 attribution tag",
    detail: "celo_ea3016c702c6 · every Vessel write carries it",
    href: "https://heyvessel.vercel.app/api/proof/0x024651e619ae3d005d494e91d72db64363039da53c244b7afbc420fede719817",
  },
  {
    tag: "celo",
    title: "ERC-8004 agent #10328",
    detail: "Registered from the live agent wallet 0x929E…dc57",
    href: "https://8004scan.io/agents/celo/10328",
  },
  {
    tag: "celo",
    title: "Vessel contract",
    detail: "0xdf97446ccb8dd646ee603a5fad685376258606d9",
    href: "https://celoscan.io/address/0xdf97446ccb8dd646ee603a5fad685376258606d9",
  },
  {
    tag: "celo",
    title: "Workspace factory",
    detail: "0x144cd4e9…a179 · deploys a Vessel per owner",
    href: "https://celoscan.io/address/0x144cd4e9f232fef5b01bd80b88c2037474e5a179",
  },
  {
    tag: "celo",
    title: "Owner and agent",
    detail: "0xcA97…CD56 · 0x929E…dc57",
    href: "https://celoscan.io/address/0xcA9774D53057950dBb210F0218Ff72b4Ef69CD56",
  },
];

function Section({ title, note, rows }: { title: string; note: string; rows: ProofRow[] }) {
  return (
    <section className="mt-7">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[16px] font-semibold tracking-[-0.02em]">{title}</h2>
        <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/30">{note}</span>
      </div>
      <div className="mt-2 overflow-hidden rounded-[22px] bg-white ring-1 ring-black/[0.04]">
        {rows.map((row, index) => {
          const href = row.href || (row.tx ? `https://celoscan.io/tx/${row.tx}` : undefined);
          const body = (
            <div className={`flex items-center gap-3 px-4 py-3.5 ${index ? "border-t border-line" : ""}`}>
              <span className="w-12 shrink-0 text-[8px] font-semibold uppercase tracking-[0.12em] text-ink/30">
                {row.tag}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold tracking-[-0.01em]">{row.title}</p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-ink/45">{row.detail}</p>
                {row.tx && (
                  <p className="mt-1 truncate font-mono text-[8px] text-ink/25">
                    {row.tx.slice(0, 18)}…{row.tx.slice(-8)}
                  </p>
                )}
              </div>
              {row.status ? (
                <span className="shrink-0 rounded-full bg-ink/[0.04] px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-ink/35">
                  {row.status}
                </span>
              ) : href ? (
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink/25" />
              ) : null}
            </div>
          );
          return href ? (
            <a key={row.title} href={href} target="_blank" rel="noreferrer" className="block transition hover:bg-ink/[0.02]">
              {body}
            </a>
          ) : (
            <div key={row.title}>{body}</div>
          );
        })}
      </div>
    </section>
  );
}

export default function ProofPage() {
  return (
    <div className="studio min-h-dvh">
      <div className="mx-auto w-full max-w-[820px] bg-paper px-5 pb-16 pt-5 sm:px-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-ink/70 shadow-sm"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            proof
          </span>
        </div>

        <main className="pt-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/40">
            Celo mainnet · 42220
          </p>
          <h1 className="mt-3 max-w-[620px] text-[40px] font-semibold leading-[0.98] tracking-[-0.05em] sm:text-[54px]">
            Every payment.
            <br />
            On chain.
          </h1>
          <p className="mt-4 max-w-[600px] text-[14px] leading-relaxed text-ink/55">
            The card, the refusal, the approval, the retry, the payday, the Altana key, the Textile swap, the
            Self gate and the x402 bill. Each row opens on Celoscan or the raw evidence.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-2 rounded-[24px] bg-[#101512] p-4 text-white sm:grid-cols-4">
            {[
              ["Network", "Celo mainnet"],
              ["Vessel", "60 cNGN"],
              ["Tag", "celo_ea3016c702c6"],
              ["Agent", "Self 267"],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-white/35">{label}</p>
                <p className="mt-1 truncate font-mono text-[10px] text-white/75">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href="https://heyvessel.vercel.app/api/ledger"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 rounded-full bg-forest px-3.5 py-2 text-[10px] font-semibold text-lime"
            >
              Raw ledger JSON <ArrowUpRight className="h-3 w-3" />
            </a>
            <Link
              href="/judge"
              className="rounded-full bg-white px-3.5 py-2 text-[10px] font-semibold text-ink/65 ring-1 ring-black/[0.05]"
            >
              Judge walkthrough
            </Link>
            <a
              href="https://github.com/kaelah971/vessel/blob/main/EVIDENCE.md"
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-white px-3.5 py-2 text-[10px] font-semibold text-ink/65 ring-1 ring-black/[0.05]"
            >
              Evidence archive
            </a>
          </div>

          <Section title="The exactly-once story" note="core" rows={core} />
          <Section title="Thence studio" note="current workspace" rows={thence} />
          <Section title="Altana" note="session key" rows={altana} />
          <Section title="Textile FX" note="corridor" rows={textile} />
          <Section title="Self and x402" note="identity + bill" rows={selfX402} />
          <Section title="Celo identity" note="tag + registry" rows={identity} />

          <div className="mt-6 flex items-start gap-2.5 rounded-[22px] bg-mint/70 p-4 text-[11px] leading-relaxed text-[#1F6B4A]">
            <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Read-only. This page connects no wallet, sends no transaction and needs no login. Thence studio is
              the current funded workspace; the original demo Vessel and Meridian Studio remain public evidence.
              Every receipt above is a Celo transaction you can open without an account.
            </p>
          </div>

          <p className="mt-4 text-center text-[10px] text-ink/30">
            Vessel · Agents Open for Business · Celo
          </p>
        </main>
      </div>
    </div>
  );
}
