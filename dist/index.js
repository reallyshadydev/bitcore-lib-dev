import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { logger } from './lib/logger.js';
import { registerApiRoutes } from './routes/index.js';
import { ensureDb } from './lib/db.js';
import { createBot } from './bot/index.js';
const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.text({ type: ['text/*', 'application/octet-stream', 'application/x-www-form-urlencoded'], limit: '1mb' }));
app.use(cors());
app.use(helmet());
app.use(rateLimit({
    windowMs: 60_000,
    limit: 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: 'Too many requests, please try again later.',
}));
registerApiRoutes(app);
const port = Number(process.env.PORT || 3000);
async function start() {
    await ensureDb();
    // Start Telegram bot in background
    if (process.env.BOT_TOKEN) {
        const bot = createBot();
        bot.launch().then(() => logger.info('Telegram bot launched')).catch((e) => logger.error(e, 'Bot launch failed'));
        process.once('SIGINT', () => bot.stop('SIGINT'));
        process.once('SIGTERM', () => bot.stop('SIGTERM'));
    }
    app.listen(port, () => {
        logger.info({ port }, 'Server listening');
    });
}
start().catch((err) => {
    logger.error(err, 'Fatal error during startup');
    process.exit(1);
});
//# sourceMappingURL=index.js.map