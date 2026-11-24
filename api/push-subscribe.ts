/**
 * Vercel Serverless endpoint: registers a device's Web Push subscription.
 * Stores subscriptions in Upstash / Vercel KV when configured.
 */
interface Req {
  method?: string;
  body?: { subscription?: { endpoint?: string } };
}
interface Res {
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const subscription = req.body?.subscription;
  if (!subscription?.endpoint) {
    return res.status(400).json({ error: 'Missing push subscription endpoint' });
  }

  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;

  if (kvUrl && kvToken) {
    await fetch(`${kvUrl}/hset/picotask:subs`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kvToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        [subscription.endpoint]: JSON.stringify(subscription),
      }),
    });
  }

  return res.status(200).json({ ok: true });
}
