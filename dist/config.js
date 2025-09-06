import path from 'node:path';
import fs from 'node:fs';
const DATA_DIR = process.env.DATA_DIR || '/workspace/data';
const DB_FILE = path.join(DATA_DIR, 'dogeev_tipbot.sqlite');
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}
export const config = {
    port: Number(process.env.PORT || 3000),
    botToken: process.env.BOT_TOKEN || '',
    botUsername: process.env.BOT_USERNAME || 'mydogeevbot',
    dbFile: DB_FILE,
    mempoolBaseUrl: process.env.MEMPOOL_BASE_URL || 'https://dev-mempool.space',
    minConfirmations: Number(process.env.MIN_CONFIRMATIONS || 1),
    network: process.env.DOGEEV_NETWORK || 'dev',
    masterXprv: process.env.MASTER_XPRV || '',
};
//# sourceMappingURL=config.js.map