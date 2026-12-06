// Capture AbaPay's refusal of the literal demo recipient 08021234567.
// One POST, no payment attempt: the guard rejects before any 402 challenge.
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');
const body = {
  serviceID: 'airtel',
  serviceCategory: 'AIRTIME',
  network: 'AIRTEL',
  billersCode: '08021234567',
  nairaAmount: 50,
  token: 'USDT',
  blockchain: 'CELO',
  wallet_address: '0x5AEADD9Da2Ba4cee68bB489036FFB6851D09A22d',
};
const res = await fetch('https://agents.abapays.com/api/pay/x402', {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'X-Agent-Name': 'Vessel',
    'X-Agent-Id': '267',
  },
  body: JSON.stringify(body),
});
const raw = await res.text();
let parsed = null;
try { parsed = JSON.parse(raw); } catch {}
const record = {
  capturedAt: new Date().toISOString(),
  purpose: 'Raw refusal of the literal example recipient 08021234567, cited by README and deployments/x402-settlement.json.',
  url: 'https://agents.abapays.com/api/pay/x402',
  request: body,
  httpStatus: res.status,
  responseHeaders: Object.fromEntries(res.headers.entries()),
  rawBody: raw,
  parsed,
};
fs.writeFileSync(path.join(ROOT, 'deployments/x402-example-number.json'), JSON.stringify(record, null, 2) + '\n');
console.log('HTTP', res.status, parsed?.errorCode || '', parsed?.error || raw.slice(0, 200));
