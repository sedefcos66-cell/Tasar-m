import { handle } from './_lib.js';
// Tarayıcının bildirime abone olması için gereken herkese açık anahtar
export default handle(async () => ({ publicKey: process.env.VAPID_PUBLIC_KEY || '' }), ['GET']);
