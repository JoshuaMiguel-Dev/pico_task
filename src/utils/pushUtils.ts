/**
 * Client-side Web Push subscription & background reminder sync utilities.
 * Works seamlessly with the custom Service Worker (`src/sw.ts`) and Vercel `/api/push-*`
 * endpoints when `VITE_VAPID_PUBLIC_KEY` is configured.
 */

const PUSH_SUB_STORAGE_KEY = 'pico_push_subscription_v1';

export type WebPushState =
  | 'subscribed'
  | 'ready'
  | 'unconfigured'
  | 'unsupported';

function getVapidPublicKey(): string {
  return (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined)?.trim() || '';
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const output = new Uint8Array(new ArrayBuffer(rawData.length));
  for (let i = 0; i < rawData.length; i++) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window
  );
}

export function getSavedPushSubscription(): PushSubscriptionJSON | null {
  try {
    const raw = localStorage.getItem(PUSH_SUB_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PushSubscriptionJSON;
  } catch {
    return null;
  }
}

export async function getWebPushState(): Promise<WebPushState> {
  if (!isWebPushSupported()) return 'unsupported';
  if (!getVapidPublicKey()) return 'unconfigured';

  try {
    const registration = await navigator.serviceWorker.getRegistration();
    const existing = await registration?.pushManager.getSubscription();
    if (existing) {
      localStorage.setItem(PUSH_SUB_STORAGE_KEY, JSON.stringify(existing.toJSON()));
      return 'subscribed';
    }
  } catch {
    // Ignore lookup errors
  }

  return 'ready';
}

/**
 * Subscribes the active Service Worker to Web Push and registers the subscription
 * with `/api/push-subscribe`.
 */
export async function subscribeToWebPush(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!isWebPushSupported()) {
    return { ok: false, message: 'Web Push is not supported on this browser.' };
  }

  const vapidKey = getVapidPublicKey();
  if (!vapidKey) {
    return {
      ok: false,
      message: 'Set VITE_VAPID_PUBLIC_KEY in Vercel env vars to enable closed-app push.',
    };
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      });
    }

    const subJson = subscription.toJSON();
    localStorage.setItem(PUSH_SUB_STORAGE_KEY, JSON.stringify(subJson));

    await fetch('/api/push-subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: subJson }),
    });

    return { ok: true, message: 'Background push active! Alerts will fire even when closed.' };
  } catch {
    return {
      ok: false,
      message: 'Could not subscribe to background push. Check notification permission.',
    };
  }
}

/**
 * Syncs a scheduled calendar reminder or task deadline to `/api/push-schedule`
 * so the backend cron wakes the Service Worker at the exact trigger time.
 * Fails silently when offline or unsubscribed so local-first usage stays instant.
 */
export async function syncScheduledReminderToPush(params: {
  id: string;
  title: string;
  body: string;
  triggerAtIso: string;
}): Promise<void> {
  const subscription = getSavedPushSubscription();
  if (!subscription || !navigator.onLine || !getVapidPublicKey()) return;

  try {
    await fetch('/api/push-schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription,
        reminder: params,
      }),
    });
  } catch {
    // Offline or local dev without serverless runtime
  }
}

/**
 * Cancels a previously queued background push reminder (when deleted or completed).
 */
export async function cancelScheduledReminderPush(id: string): Promise<void> {
  const subscription = getSavedPushSubscription();
  if (!subscription || !navigator.onLine || !getVapidPublicKey()) return;

  try {
    await fetch('/api/push-schedule', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpoint: subscription.endpoint,
        id,
      }),
    });
  } catch {
    // Ignore offline/dev errors
  }
}
