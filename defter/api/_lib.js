// Ortak yardımcılar. "_" ile başlayan dosyalar Vercel'de adres olarak yayınlanmaz.
import { createHash } from 'node:crypto';
import webpush from 'web-push';
import { Redis } from '@upstash/redis';

export const SUBS_KEY = 'defterim:abonelikler';
const MAX_SUBS = 20;

// Upstash Redis bağlantısı. Vercel Marketplace entegrasyonu bu değişkenleri otomatik ekler.
export function store() {
  if (globalThis.__DEFTER_TEST_STORE) return globalThis.__DEFTER_TEST_STORE;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new HttpError(500, 'Sunucuda Redis ayarı eksik (KV_REST_API_URL / KV_REST_API_TOKEN).');
  return new Redis({ url, token });
}

export function push() {
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) throw new HttpError(500, 'Sunucuda VAPID anahtarları eksik.');
  const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const subject = process.env.VAPID_SUBJECT || (site ? `https://${site}` : 'mailto:defterim@example.com');
  webpush.setVapidDetails(subject, pub, priv);
  return webpush;
}

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const idOf = (endpoint) => createHash('sha256').update(endpoint).digest('hex').slice(0, 32);

export function validSubscription(s) {
  return s && typeof s.endpoint === 'string' && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 1000 &&
    s.keys && typeof s.keys.p256dh === 'string' && typeof s.keys.auth === 'string';
}

export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return {}; }
}

export function parseSub(v) {
  if (!v) return null;
  if (typeof v === 'string') { try { return JSON.parse(v); } catch { return null; } }
  return v;
}

// prefs: { evening: akşam 21:00 hatırlatıcısı, quote: öğlen 12:00 günün sözü }. Eski kayıtlarda yoksa ikisi de açık sayılır.
export function cleanPrefs(p, old) {
  // morning: 09:00 motivasyon sözü, quote: 12:00 günün düşünürü, evening: eski 21:00 hatırlatıcısı (artık zamanlanmıyor)
  const base = { morning: true, evening: true, quote: true, ...(old || {}) };
  for (const k of ['morning', 'evening', 'quote']) if (p && typeof p[k] === 'boolean') base[k] = p[k];
  return base;
}

export async function saveSubscription(sub, prefs) {
  const db = store();
  const id = idOf(sub.endpoint);
  const existing = parseSub(await db.hget(SUBS_KEY, id));
  if (!existing && (await db.hlen(SUBS_KEY)) >= MAX_SUBS) throw new HttpError(429, 'Çok fazla cihaz kayıtlı.');
  await db.hset(SUBS_KEY, { [id]: JSON.stringify({ endpoint: sub.endpoint, keys: sub.keys, prefs: cleanPrefs(prefs, existing && existing.prefs) }) });
}

// Bir aboneliğe bildirim gönderir. Abonelik artık geçersizse (404/410) siler.
export async function sendTo(sub, payload) {
  try {
    await push().sendNotification(sub, JSON.stringify(payload), { TTL: 60 * 60 * 3, urgency: 'normal' });
    return { ok: true };
  } catch (err) {
    if (err && (err.statusCode === 404 || err.statusCode === 410)) {
      await store().hdel(SUBS_KEY, idOf(sub.endpoint));
      return { ok: false, removed: true };
    }
    return { ok: false, error: err && (err.body || err.message) };
  }
}

// Akşam mesajları: her gün sırayla biri seçilir.
export const MESSAGES = [
  { title: 'Bugün neler yaptın?', body: 'Defterine bir göz at, tek bir madde bile sayılır.' },
  { title: 'Akşam molası 🌙', body: 'Bugünün sayfası seni bekliyor. Küçük bir işaret yeter.' },
  { title: 'Günün nasıl geçti?', body: 'Yaptığın her küçük şey defterinde yer almayı hak ediyor.' },
  { title: 'Bir dakikan var mı? 📒', body: 'Bugün ne öğrendin, ne denedin? Defterine not düş.' },
  { title: 'Kendine bir bak 💛', body: 'Mükemmel olmak zorunda değil. Bugün attığın adımları işaretle.' },
  { title: 'Günün kapanışı ✨', body: 'Defterini açıp bugüne küçük bir tik atmaya ne dersin?' }
];

export function messageForToday(date = new Date()) {
  // Türkiye saatine göre yılın günü
  const tr = new Date(date.toLocaleString('en-US', { timeZone: 'Europe/Istanbul' }));
  const start = new Date(tr.getFullYear(), 0, 0);
  const day = Math.floor((tr - start) / 86400000);
  return MESSAGES[day % MESSAGES.length];
}

export function handle(fn, methods) {
  return async (req, res) => {
    try {
      if (methods && !methods.includes(req.method)) throw new HttpError(405, 'Bu yöntem desteklenmiyor.');
      const out = await fn(req, res);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json(out || { ok: true });
    } catch (err) {
      const status = err.status || 500;
      if (status >= 500) console.error(err);
      res.status(status).json({ error: err.message || 'Sunucu hatası' });
    }
  };
}
