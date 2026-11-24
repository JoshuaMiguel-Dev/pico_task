/**
 * Vercel Serverless endpoint: queues or removes scheduled Web Push reminders
 * in Vercel KV / Upstash Redis so `/api/push-cron` can deliver them even when closed.
 */
interface ScheduledPushJob {
  id: string;
  title: string;
  body: string;
  triggerAtIso: string;
  subscription: { endpoint: string; keys?: { p256dh?: string; auth?: string } };
}

interface Req {
  method?: string;
  body?: {
    subscription?: ScheduledPushJob['subscription'];
    reminder?: { id: string; title: string; body: string; triggerAtIso: string };
    endpoint?: string;
    id?: string;
  };
}
interface Res {
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: Req, res: Res) {
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;

  if (!kvUrl || !kvToken) {
    return res.status(200).json({
      ok: true,
      stored: false,
      note: 'Configure KV_REST_API_URL and KV_REST_API_TOKEN to persist scheduled pushes.',
    });
  }

  if (req.method === 'POST') {
    const { subscription, reminder } = req.body ?? {};
    if (!subscription?.endpoint || !reminder?.id || !reminder.triggerAtIso) {
      return res.status(400).json({ error: 'Invalid reminder payload' });
    }

    const fieldKey = `${subscription.endpoint}::${reminder.id}`;
    const job: ScheduledPushJob = {
      ...reminder,
      subscription,
    };

    await fetch(`${kvUrl}/hset/picotask:jobs`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kvToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ [fieldKey]: JSON.stringify(job) }),
    });

    return res.status(200).json({ ok: true, stored: true });
  }

  if (req.method === 'DELETE') {
    const { endpoint, id } = req.body ?? {};
    if (!endpoint || !id) {
      return res.status(400).json({ error: 'Missing endpoint or id' });
    }
    const fieldKey = `${endpoint}::${id}`;
    await fetch(`${kvUrl}/hdel/picotask:jobs/${encodeURIComponent(fieldKey)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${kvToken}` },
    });
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
