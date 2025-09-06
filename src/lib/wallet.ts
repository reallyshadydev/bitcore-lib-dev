import { config } from '../config.js';

export type DerivedAddress = { address: string; path: string };

async function loadBitcore(): Promise<any> {
  try {
    // Expecting a package named 'bitcore-lib-dev' to be installed
    const mod = await import('bitcore-lib-dev');
    return mod;
  } catch {
    throw new Error('bitcore-lib-dev is not installed. Install or configure it to enable deposit addresses.');
  }
}

export async function deriveDepositAddressForUser(userId: number): Promise<DerivedAddress> {
  if (!config.masterXprv) {
    throw new Error('MASTER_XPRV not set');
  }
  const bitcore = await loadBitcore();
  const net = bitcore.Networks.get(config.network) || bitcore.Networks.livenet;
  const xprv = new bitcore.HDPrivateKey(config.masterXprv);
  const path = `m/44'/3'/0'/0/${userId}`;
  const child = xprv.derive(path);
  const address = new bitcore.Address(child.publicKey, net).toString();
  return { address, path };
}

