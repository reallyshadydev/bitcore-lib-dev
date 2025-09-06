import pino from 'pino';
const isProd = process.env.NODE_ENV === 'production';
export const logger = pino({
    level: process.env.LOG_LEVEL || 'info',
    ...(isProd
        ? {}
        : {
            transport: {
                target: 'pino-pretty',
                options: { translateTime: 'SYS:standard' },
            },
        }),
});
//# sourceMappingURL=logger.js.map