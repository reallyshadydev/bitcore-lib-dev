import type { Express } from 'express';
import express from 'express';
import { registerApi } from './api.js';

export function registerApiRoutes(app: Express) {
  const router = express.Router();
  registerApi(router);
  app.use('/api', router);
}

