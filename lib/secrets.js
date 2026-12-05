import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export function encryptionReady() {
  const encoded = process.env.APP_ENCRYPTION_KEY;
  if (!encoded) return false;
  const key = Buffer.from(encoded, 'base64');
  return key.length === 32;
}

function encryptionKey() {
  if (!encryptionReady()) throw new Error('APP_ENCRYPTION_KEY ausente ou inválida.');
  const key = Buffer.from(process.env.APP_ENCRYPTION_KEY, 'base64');
  return key;
}

export function encrypt(value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString('base64url')).join('.');
}

export function decrypt(payload) {
  const [encodedIv, encodedTag, encodedData] = payload.split('.');
  if (!encodedIv || !encodedTag || encodedData === undefined) throw new Error('Segredo salvo inválido.');
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(encodedIv, 'base64url'));
  decipher.setAuthTag(Buffer.from(encodedTag, 'base64url'));
  return Buffer.concat([
    decipher.update(Buffer.from(encodedData, 'base64url')),
    decipher.final(),
  ]).toString('utf8');
}
