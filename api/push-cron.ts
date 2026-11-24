/**
 * Vercel Cron endpoint (`* * * * *`): checks due scheduled reminders in Vercel KV / Upstash
 * and dispatches real Web Push notifications via `web-push` so alerts fire even when closed.
 */
interface ScheduledPushJob {
  id: string;
  title: string;
  body: string;
  triggerAtIso: string;
  subscription: { endpoint: string; keys?: { p256dh?: string; auth?: string } };
}

interface Req {
  headers?: Record<string, string | undefined>;
}
interface Res {
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: Req, res: Res) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers?.authorization !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;
  const vapidPublic = process.env.VITE_VAPID_PUBLIC_KEY;
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY;
  const vapidSubject = process.env.VAPID_SUBJECT || 'mailto:picotask@example.com';

  if (!kvUrl || !kvToken || !vapidPublic || !vapidPrivate) {
    return res.status(200).json({
      ok: true,
      sent: 0,
      note: 'Missing KV or VAPID environment variables.',
    });
  }

  // Dynamically load web-push if installed on the server runtime
  const webpushModule = (await import('web-push' as string).catch(() => null)) as {
    default?: {
      setVapidDetails: (subject: string, pub: string, priv: string) => void;
      sendNotification: (sub: unknown, payload: string) => Promise<void>;
    };
  } | null;

  const webpush = webpushModule?.default;
  if (!webpush) {
    return res.status(200).json({
      ok: false,
      note: 'Install `web-push` in dependencies before running push-cron in production.',
    });
  }

  webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

  const listResp = await fetch(`${kvUrl}/hgetall/picotask:jobs`, {
    headers: { Authorization: `Bearer ${kvToken}` },
  });
  const data = (await listResp.json()) as { result?: Record<string, string> | string[] };

  const entries: [string, string][] = Array.isArray(data.result)
    ? (() => {
        const pairs: [string, string][] = [];
        for (let i = 0; i < data.result.length; i += 2) {
          pairs.push([data.result[i], data.result[i + 1]]);
        }
        return pairs;
      })()
    : Object.entries(data.result ?? {});

  const nowMs = Date.now();
  let sentCount = 0;

  for (const [fieldKey, rawJob] of entries) {
    try {
      const job = JSON.parse(rawJob) as ScheduledPushJob;
      const triggerMs = Date.parse(job.triggerAtIso);
      if (Number.isNaN(triggerMs) || triggerMs > nowMs) continue;

      await webpush.sendNotification(
        job.subscription,
        JSON.stringify({
          title: job.title,
          body: job.body,
          tag: job.id,
          url: '/',
        }),
      );
      sentCount += 1;

      await fetch(`${kvUrl}/hdel/picotask:jobs/${encodeURIComponent(fieldKey)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${kvToken}` },
      });
    } catch {
      // Remove expired/invalid subscriptions or retry next tick
    }
  }

  return res.status(200).json({ ok: true, sent: sentCount });
}
