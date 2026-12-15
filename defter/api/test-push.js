import { handle, readBody, validSubscription, store, idOf, SUBS_KEY, sendTo, parseSub, HttpError } from './_lib.js';
// Yalnızca kayıtlı bir cihaza, kendi isteğiyle test bildirimi gönderir.
export default handle(async (req) => {
  const { subscription } = await readBody(req);
  if (!validSubscription(subscription)) throw new HttpError(400, 'Geçersiz bildirim aboneliği.');
  const saved = parseSub(await store().hget(SUBS_KEY, idOf(subscription.endpoint)));
  if (!saved) throw new HttpError(404, 'Bu cihaz kayıtlı değil. Hatırlatıcıyı kapatıp yeniden aç.');
  const r = await sendTo(saved, { title: 'Test bildirimi 🎉', body: 'Harika, bildirimler çalışıyor! Her akşam 21:00\'de görüşürüz.', tag: 'defterim-test' });
  if (!r.ok) throw new HttpError(502, r.removed ? 'Abonelik geçersizdi ve silindi. Hatırlatıcıyı yeniden aç.' : 'Bildirim servisi isteği reddetti.');
  return { ok: true };
}, ['POST']);
