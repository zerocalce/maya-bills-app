import type { NextApiRequest, NextApiResponse } from 'next';
import { randomUUID } from 'node:crypto';
import { CashInRequestSchema } from '@/utils/schemas';
import { getMayaTokenServer } from '@/utils/maya';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const parsed = CashInRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    console.error('[api/wallets/cash-in] Validation failed', parsed.error.flatten());
    return res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() });
  }

  const tokenResult = await getMayaTokenServer();
  if (!tokenResult.ok) {
    console.error('[api/wallets/cash-in] Token retrieval failed', tokenResult.status);
    return res.status(tokenResult.status).json({ error: tokenResult.error });
  }

  // TODO: Replace with real provider call using tokenResult.token
  const id = randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase();
  const { wallet, recipient, amount, method } = parsed.data;

  return res.status(200).json({
    transactionId: id,
    wallet,
    recipient,
    amount,
    method,
  });
}
