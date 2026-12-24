import express from 'express';
import { ringTill } from '@extropy/signalflow';

export const app: express.Express = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ service: '@extropy/merchant-till', face: 'merchant-till', status: 'ok' });
});

// Preserve explicit zeroes, including the training cap. Only omitted factors get defaults.
function readNumber(value: unknown): number | undefined {
  if (value === undefined) return undefined;
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : 0;
}

app.post('/sale', (req, res) => {
  const body = req.body ?? {};
  const result = ringTill({
    xpStanding: readNumber(body.xpStanding) ?? 0,
    standing: {
      H_cap: readNumber(body.H_cap),
      S: readNumber(body.S),
      CT: readNumber(body.CT) ?? 0,
      kappa: readNumber(body.kappa),
      beta: readNumber(body.beta),
      listPrice: readNumber(body.listPrice) ?? 0,
    },
  });
  res.json(result);
});
