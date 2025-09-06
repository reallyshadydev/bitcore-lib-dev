# DogecoinEV Telegram Tipbot

Node.js TypeScript bot and API for tipping DOGEEV and broadcasting raw tx.

## Features
- POST /api/tx: broadcast raw transaction hex to dev mempool
- Telegram bot commands: /start, /deposit, /balance, /tip, /faucet, /help
- SQLite ledger for internal tips

## Setup
1. Requirements: Node 18+
2. Install deps:
```bash
npm install
```
3. Configure env in `.env`:
```bash
BOT_TOKEN=your_telegram_bot_token
BOT_USERNAME=mydogeevbot
MEMPOOL_BASE_URL=https://dev-mempool.space
MIN_CONFIRMATIONS=1
DOGEEV_NETWORK=dev
MASTER_XPRV= # wallet xprv for deposit addresses (optional now)
```
4. Build and run:
```bash
npm run build
npm start
```

## API
- POST /api/tx
  - Body: raw hex string or `{ "hex": "..." }`
  - Response: `{ "txid": "..." }`

## Notes
- Deposit addresses require `bitcore-lib-dev` available in runtime. A placeholder type is included.
- For production, set `NODE_ENV=production`.
