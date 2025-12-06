import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const clientId = process.env.MAYA_CLIENT_ID;
  const clientSecret = process.env.MAYA_CLIENT_SECRET;
  const baseUrl = process.env.MAYA_ISSUING_BASE_URL || 'https://connect-sb-issuing.paymaya.com';

  if (!clientId || !clientSecret) {
    return res.status(500).json({ error: 'Server not configured: set MAYA_CLIENT_ID and MAYA_CLIENT_SECRET' });
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`, 'ascii').toString('base64');

  try {
    const response = await fetch(`${baseUrl}/token`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${basic}`,
      },
      body: new URLSearchParams({ grant_type: 'client_credentials' }).toString(),
    });

    const text = await response.text();
    if (!response.ok) {
      return res.status(response.status).json({ error: 'Token fetch failed', details: text });
    }
    const json = JSON.parse(text);
    return res.status(200).json(json);
  } catch {
    return res.status(500).json({ error: 'Upstream request error' });
  }
}
