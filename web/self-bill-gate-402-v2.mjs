// Re-capture the live Self-267 bill quote after the Vercel redeploy.
// Signed as Self Agent ID 267, 50 NGN Airtel, recipient 8021234567.
// Saves a new file; never overwrites the earlier capture.
import fs from 'fs';
import { SelfAgent } from '@selfxyz/agent-sdk';

const key = fs.readFileSync('../.keys/self-agent.key', 'utf8').trim();
const meta = JSON.parse(fs.readFileSync('../.keys/self-agent.json', 'utf8'));
const agent = new SelfAgent({ privateKey: key, network: 'mainnet' });

const body = JSON.stringify({
  serviceID: 'airtel',
  serviceCategory: 'AIRTIME',
  network: 'AIRTEL',
  billersCode: '8021234567',
  nairaAmount: 50,
});
const res = await agent.fetch('https://pot-delta-sooty.vercel.app/api/agent/bill', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body,
});
const text = await res.text();
let parsed = null;
try { parsed = JSON.parse(text); } catch {}

const EXPECTED = {
  requestId: '202612051953gkbra8yvbukv',
  txHash: '0xfecfee0debec359e3e84e189a0d898c3d732257490e39c0ecff510bdea99fd5f',
};
const record = {
  at: new Date().toISOString(),
  gate: 'https://pot-delta-sooty.vercel.app/api/agent/bill',
  self: { agentId: meta.agentId, address: meta.address },
  requestBody: JSON.parse(body),
  httpStatus: res.status,
  upstreamStatus: parsed?.upstreamStatus ?? null,
  price: parsed?.price ?? null,
  delivery: parsed?.delivery ?? null,
  expectedFreshReceipt: EXPECTED,
  deliveryMatchesFreshReceipt:
    parsed?.delivery?.requestId === EXPECTED.requestId &&
    parsed?.delivery?.txHash === EXPECTED.txHash,
  body: parsed || text.slice(0, 2000),
};
fs.writeFileSync('../deployments/x402-gate-402-v2.json', JSON.stringify(record, null, 2) + '\n');
console.log('GATE HTTP', res.status, 'upstream', record.upstreamStatus);
console.log('delivery', JSON.stringify(record.delivery));
console.log('matches fresh receipt:', record.deliveryMatchesFreshReceipt);
