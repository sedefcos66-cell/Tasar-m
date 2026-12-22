import { handle, store, SUBS_KEY, sendTo, parseSub, messageForToday, HttpError } from './_lib.js';
// Vercel Cron her gün 18:00 UTC'de (Türkiye'de 21:00) bu adresi çağırır.
export default handle(async (req) => {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) throw new HttpError(401, 'Yetkisiz.');
  const all = (await store().hgetall(SUBS_KEY)) || {};
  const msg = messageForToday();
  let sent = 0, removed = 0, failed = 0;
  for (const raw of Object.values(all)) {
    const sub = parseSub(raw);
    if (!sub) continue;
    if (sub.prefs && sub.prefs.evening === false) continue;
    const r = await sendTo(sub, { ...msg, url: './?bugun=1' });
    if (r.ok) sent++; else if (r.removed) removed++; else failed++;
  }
  return { ok: true, sent, removed, failed };
}, ['GET']);
