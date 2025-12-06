export async function getMayaTokenServer() {
  if (process.env.MOCK_MODE === 'true' || process.env.NODE_ENV === 'test') {
    return { ok: true as const, token: 'MOCK_TOKEN', expires_in: 3600 };
  }
  const clientId = process.env.MAYA_CLIENT_ID;
  const clientSecret = process.env.MAYA_CLIENT_SECRET;
  const baseUrl = process.env.MAYA_ISSUING_BASE_URL || 'https://connect-sb-issuing.paymaya.com';

  if (!clientId || !clientSecret) {
    return { ok: false as const, status: 500, error: 'Server not configured: set MAYA_CLIENT_ID and MAYA_CLIENT_SECRET' };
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
      return { ok: false as const, status: response.status, error: text };
    }
    const json = JSON.parse(text);
    return { ok: true as const, token: json.access_token as string, expires_in: json.expires_in as number };
  } catch {
    return { ok: false as const, status: 500, error: 'Upstream request error' };
  }
}
