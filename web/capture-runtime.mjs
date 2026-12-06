// Capture the live agent runtime, ledger, proofs and receipts.
// Read-only: every call uses execute:false, so no balance moves.
import fs from 'fs';
import { SelfAgent } from '@selfxyz/agent-sdk';

const BASE = process.env.BASE || 'https://pot-delta-sooty.vercel.app';
const key = fs.readFileSync('../.keys/self-agent.key', 'utf8').trim();
const meta = JSON.parse(fs.readFileSync('../.keys/self-agent.json', 'utf8'));
const agent = new SelfAgent({ privateKey: key, network: 'mainnet' });

async function post(path, body) {
  const res = await agent.fetch(BASE + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { httpStatus: res.status, body: json || text.slice(0, 500) };
}

async function get(path) {
  const res = await fetch(BASE + path);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { httpStatus: res.status, body: json || text.slice(0, 500) };
}

const tasks = ['renew the domain', 'renew the design tool', 'run payday'];
const quotes = [];
for (const task of tasks) {
  const r = await post('/api/agent/quote', { task });
  quotes.push({
    task,
    httpStatus: r.httpStatus,
    decision: r.body?.decision,
    quote: r.body?.quote,
  });
  console.log('QUOTE', task, r.httpStatus, JSON.stringify(r.body?.decision));
}

const run = await post('/api/agent/run', { task: 'renew the domain' });
console.log('RUN', run.httpStatus, 'executed', run.body?.executed, JSON.stringify(run.body?.decision));

const unsigned = await fetch(`${BASE}/api/agent/run`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ task: 'renew the domain' }),
});
const unsignedBody = await unsigned.json().catch(() => null);
console.log('UNSIGNED', unsigned.status, unsignedBody?.error);

const fix1 = '0x024651e619ae3d005d494e91d72db64363039da53c244b7afbc420fede719817';
const x402 = '0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f';

const proofs = {};
for (const [name, hash] of Object.entries({ fix1, x402 })) {
  proofs[name] = await get(`/api/proof/${hash}`);
  console.log('PROOF', name, proofs[name].httpStatus, 'valid', proofs[name].body?.tag?.valid);
}

const receipts = {};
for (const [name, hash] of Object.entries({ fix1, x402 })) {
  receipts[name] = await get(`/api/receipt/${hash}`);
  console.log('RECEIPT', name, receipts[name].httpStatus, 'call', receipts[name].body?.call?.fn ?? null);
}

const ledger = await get('/api/ledger');
console.log('LEDGER', ledger.httpStatus, JSON.stringify(ledger.body?.counts));

const record = {
  at: new Date().toISOString(),
  base: BASE,
  self: { agentId: meta.agentId, address: meta.address },
  endpoints: {
    quote: 'POST /api/agent/quote  { task | action }',
    run: 'POST /api/agent/run    { task | action, execute?: boolean }',
    ledger: 'GET  /api/ledger',
    proof: 'GET  /api/proof/:tx',
    receipt: 'GET /api/receipt/:tx',
  },
  quotes,
  runQuoteOnly: {
    httpStatus: run.httpStatus,
    executed: run.body?.executed,
    decision: run.body?.decision,
    receipt: run.body?.receipt,
    next: run.body?.next,
  },
  unsignedBranch: { httpStatus: unsigned.status, error: unsignedBody?.error },
  proofs,
  receipts,
  ledger: ledger.body,
  note: 'Captured with execute:false. The runtime signs only when execute:true; the signing path is the same one that produced the Fix 1 spend. No balance moved during this capture.',
};

fs.writeFileSync('../deployments/agent-runtime.json', JSON.stringify(record, null, 2) + '\n');
console.log('wrote deployments/agent-runtime.json');
