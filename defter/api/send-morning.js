import { handle, store, SUBS_KEY, sendTo, parseSub, HttpError } from './_lib.js';
import { gununDusunuru } from './_dusunurler.js';
// Vercel Cron her gün 06:00 UTC'de (Türkiye'de 09:00) bu adresi çağırır: sabah motivasyon sözü.
export default handle(async (req) => {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) throw new HttpError(401, 'Yetkisiz.');
  const all = (await store().hgetall(SUBS_KEY)) || {};
  const { dusunur, soz } = gununDusunuru();
  let sent = 0, removed = 0, failed = 0, skipped = 0;
  for (const raw of Object.values(all)) {
    const sub = parseSub(raw);
    if (!sub) continue;
    if (sub.prefs && sub.prefs.morning === false) { skipped++; continue; }
    const r = await sendTo(sub, { title: 'Günaydın ☀️', body: `“${soz[0]}” — ${dusunur.ad}`, url: './?bugun=1', tag: 'defterim-sabah' });
    if (r.ok) sent++; else if (r.removed) removed++; else failed++;
  }
  return { ok: true, sent, removed, failed, skipped };
}, ['GET']);
