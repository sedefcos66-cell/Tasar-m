import { handle, readBody, store, idOf, SUBS_KEY, HttpError } from './_lib.js';
export default handle(async (req) => {
  const { endpoint } = await readBody(req);
  if (typeof endpoint !== 'string' || !endpoint) throw new HttpError(400, 'Adres eksik.');
  await store().hdel(SUBS_KEY, idOf(endpoint));
  return { ok: true };
}, ['POST']);
