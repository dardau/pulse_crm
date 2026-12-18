#!/usr/bin/env tsx
// @nx-target-name: serve
import express, { NextFunction, Request, Response } from 'express';
import { ClientsService, ValidationError } from '@pulse/api-clients';
import { ApiError, ClientInput, parseClientQuery } from '@pulse/models';

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3333;
/** Optional delay to see loading states in the UI, e.g. API_DELAY_MS=600 */
const delayMs = Number(process.env.API_DELAY_MS ?? 0);

const app = express();
const clients = new ClientsService();

app.use(express.json());

if (delayMs > 0) {
  app.use((_req, _res, next) => setTimeout(next, delayMs));
}

const notFound = (res: Response) =>
  res.status(404).json({ message: 'Client not found' } satisfies ApiError);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/clients', (req, res) => {
  res.json(clients.list(parseClientQuery(req.query)));
});

app.get('/api/clients/email-available', (req, res) => {
  const email = String(req.query['email'] ?? '');
  const excludeId = req.query['excludeId']
    ? String(req.query['excludeId'])
    : undefined;
  res.json({ available: !clients.isEmailTaken(email, excludeId) });
});

app.get('/api/clients/:id', (req, res) => {
  const client = clients.getById(req.params.id);
  return client ? res.json(client) : notFound(res);
});

app.post('/api/clients', (req, res) => {
  const client = clients.create(req.body as ClientInput);
  res.status(201).json(client);
});

app.put('/api/clients/:id', (req, res) => {
  const client = clients.update(req.params.id, req.body as ClientInput);
  return client ? res.json(client) : notFound(res);
});

app.delete('/api/clients/:id', (req, res) => {
  return clients.remove(req.params.id) ? res.status(204).end() : notFound(res);
});

// Express recognises error handlers by their four arguments.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ValidationError) {
    return res.status(422).json(err.toApiError());
  }
  console.error(err);
  return res
    .status(500)
    .json({ message: 'Internal server error' } satisfies ApiError);
});

const server = app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
