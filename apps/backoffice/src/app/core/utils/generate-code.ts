import AES from 'crypto-js/aes';
import HashIds from 'hashids';

// tslint:disable:no-bitwise
export function hashCode(text) {
  let hash = 0;
  let chr;
  if (text.length === 0) {
    return hash;
  }
  for (let i = 0; i < text.length; i++) {
    chr = text.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0; // Convert to 32bit integer
  }

  if (hash < 0) {
    hash = -hash;
  }

  return hash;
}

const hashIds = new HashIds('a7a195d5-2b85-4253-8f42-34e7fcb26fc8', 0, 'QWERTYUIOPASDFGHJKLZXCVBNM0123456789');

export function hashStrFromPushId(pushId) {
  return hashIds.encode(hashCode(pushId));
}

export const AES_ENCRYPTION_KEY = '85040551f5108b79ced4f8be2da815f40828b828';

export function encrypted(companyId: string) {
  return encodeURIComponent(
    AES.encrypt(
      companyId,
      AES_ENCRYPTION_KEY,
    ),
  ).replace(/%/g, 'p1L2u3S');
}
// tslint:enable:no-bitwise
