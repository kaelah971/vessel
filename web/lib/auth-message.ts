export function signInMessage(address: string, nonce: string) {
  return `Vessel sign-in\naddress: ${address.toLowerCase()}\nchain: 42220\nnonce: ${nonce}`;
}
