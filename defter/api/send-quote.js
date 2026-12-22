import { handle, store, SUBS_KEY, sendTo, parseSub, HttpError } from './_lib.js';
import { quoteForDate } from './_quotes.js';
// Vercel Cron her gün 09:00 UTC'de (Türkiye'de 12:00) bu adresi çağırır: günün sözü bildirimi.
export default handle(async (req) => {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) throw new HttpError(401, 'Yetkisiz.');
  const all = (await store().hgetall(SUBS_KEY)) || {};
  const [text, author] = quoteForDate();
  let sent = 0, removed = 0, failed = 0, skipped = 0;
  for (const raw of Object.values(all)) {
    const sub = parseSub(raw);
    if (!sub) continue;
    if (sub.prefs && sub.prefs.quote === false) { skipped++; continue; }
    const r = await sendTo(sub, { title: 'Günün sözü ✨', body: `“${text}” — ${author}`, url: './?bugun=1', tag: 'defterim-soz' });
    if (r.ok) sent++; else if (r.removed) removed++; else failed++;
  }
  return { ok: true, sent, removed, failed, skipped };
}, ['GET']);
