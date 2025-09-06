import axios from 'axios';
import { config } from '../config.js';

export async function broadcastRawTransaction(rawHex: string): Promise<string> {
  const url = `${config.mempoolBaseUrl}/api/v1/tx`;
  const { data } = await axios.post<string>(url, rawHex, {
    headers: { 'content-type': 'text/plain' },
    timeout: 30_000,
    responseType: 'text',
    transformResponse: (x: any) => x,
  });
  // mempool returns txid as plain text
  return String(data).trim();
}

