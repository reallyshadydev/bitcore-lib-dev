import { Telegraf } from 'telegraf';
import QRCode from 'qrcode';
import { config } from '../config.js';
import { ensureUser, getBalance, transfer, credit } from '../services/ledger.js';
import { deriveDepositAddressForUser } from '../lib/wallet.js';
export function createBot() {
    if (!config.botToken) {
        throw new Error('BOT_TOKEN not configured');
    }
    const bot = new Telegraf(config.botToken);
    bot.start(async (ctx) => {
        const tgId = String(ctx.from?.id);
        const username = ctx.from?.username || undefined;
        const userId = ensureUser(tgId, username);
        await ctx.reply(`Welcome to DogecoinEV Tipbot, @${username || tgId}!`);
        const bal = getBalance(userId);
        await ctx.reply(`Your balance: ${bal.available} shibes`);
    });
    bot.command('deposit', async (ctx) => {
        const tgId = String(ctx.from?.id);
        const username = ctx.from?.username || undefined;
        const userId = ensureUser(tgId, username);
        try {
            const { address } = await deriveDepositAddressForUser(userId);
            const png = await QRCode.toBuffer(address, { width: 256 });
            await ctx.replyWithPhoto({ source: png }, { caption: `Deposit address:\n${address}` });
        }
        catch (e) {
            await ctx.reply(`Deposits unavailable: ${e.message}`);
        }
    });
    bot.command('balance', async (ctx) => {
        const tgId = String(ctx.from?.id);
        const username = ctx.from?.username || undefined;
        const userId = ensureUser(tgId, username);
        const bal = getBalance(userId);
        await ctx.reply(`Available: ${bal.available}  Locked: ${bal.locked}`);
    });
    bot.command('tip', async (ctx) => {
        const tgId = String(ctx.from?.id);
        const username = ctx.from?.username || undefined;
        const userId = ensureUser(tgId, username);
        const parts = ctx.message.text.split(/\s+/);
        if (parts.length < 3)
            return ctx.reply('Usage: /tip <@username|reply> <amount>');
        const to = parts[1];
        const amount = Number(parts[2]);
        if (!Number.isFinite(amount) || amount <= 0)
            return ctx.reply('Invalid amount');
        let toUserId = null;
        if (to.startsWith('@')) {
            toUserId = ensureUser(`username:${to.slice(1)}`, to.slice(1));
        }
        else if (ctx.message && ctx.message.reply_to_message) {
            const reply = ctx.message.reply_to_message;
            const rTid = String(reply.from.id);
            const rUser = reply.from.username || undefined;
            toUserId = ensureUser(rTid, rUser);
        }
        if (!toUserId)
            return ctx.reply('Could not resolve recipient');
        try {
            transfer(userId, toUserId, amount, 'tip');
            return ctx.reply(`Tipped ${amount} to ${to}`);
        }
        catch (e) {
            return ctx.reply(`Tip failed: ${e.message}`);
        }
    });
    bot.command('faucet', async (ctx) => {
        const tgId = String(ctx.from?.id);
        const username = ctx.from?.username || undefined;
        const userId = ensureUser(tgId, username);
        credit(userId, 1000);
        await ctx.reply('Credited 1000 test shibes.');
    });
    bot.command('help', async (ctx) => {
        await ctx.reply(`/start – register
/deposit – get your address
/balance – show balance
/tip <@user|reply> <amount> – tip users
/withdraw <addr> <amount> – coming soon`);
    });
    return bot;
}
//# sourceMappingURL=index.js.map