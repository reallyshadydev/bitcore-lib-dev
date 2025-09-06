import axios from 'axios';
import { config } from '../config.js';
export async function broadcastRawTransaction(rawHex) {
    const url = `${config.mempoolBaseUrl}/api/v1/tx`;
    const { data } = await axios.post(url, rawHex, {
        headers: { 'content-type': 'text/plain' },
        timeout: 30_000,
        responseType: 'text',
        transformResponse: (x) => x,
    });
    // mempool returns txid as plain text
    return String(data).trim();
}
//# sourceMappingURL=mempool.js.map