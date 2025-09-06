export type Balance = {
    available: number;
    locked: number;
};
export declare function ensureUser(telegramId: string, username?: string): number;
export declare function getBalance(userId: number): Balance;
export declare function credit(userId: number, amount: number): void;
export declare function transfer(fromUserId: number, toUserId: number, amount: number, memo?: string): void;
//# sourceMappingURL=ledger.d.ts.map