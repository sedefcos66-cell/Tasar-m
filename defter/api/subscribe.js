import { handle, readBody, validSubscription, saveSubscription, HttpError } from './_lib.js';
export default handle(async (req) => {
  const { subscription, prefs } = await readBody(req);
  if (!validSubscription(subscription)) throw new HttpError(400, 'Geçersiz bildirim aboneliği.');
  await saveSubscription(subscription, prefs);
  return { ok: true };
}, ['POST']);
