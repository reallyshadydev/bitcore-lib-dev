import { broadcastRawTransaction } from '../lib/mempool.js';
function isHexString(s) {
    return /^[0-9a-fA-F]+$/.test(s);
}
export function registerApi(router) {
    router.post('/tx', async (req, res) => {
        try {
            const body = req.body;
            const hex = typeof body === 'string' ? body.trim() : String(body?.hex || '').trim();
            if (!hex || !isHexString(hex)) {
                return res.status(400).json({ error: 'Invalid hex body. Send raw hex string or {hex}' });
            }
            const txid = await broadcastRawTransaction(hex);
            return res.json({ txid });
        }
        catch (err) {
            const status = err?.response?.status || 502;
            const details = err?.response?.data || err?.message || 'Unknown error';
            return res.status(status).json({ error: 'Broadcast failed', details });
        }
    });
}
//# sourceMappingURL=api.js.map