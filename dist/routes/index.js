import express from 'express';
import { registerApi } from './api.js';
export function registerApiRoutes(app) {
    const router = express.Router();
    registerApi(router);
    app.use('/api', router);
}
//# sourceMappingURL=index.js.map