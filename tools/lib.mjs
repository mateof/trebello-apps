import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, sign, verify } from 'node:crypto';

const SPKI_ED25519_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');

export function sortKeys(value) {
  if (Array.isArray(value)) return value.map((item) => (item === undefined ? null : sortKeys(item)));
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) if (value[key] !== undefined) out[key] = sortKeys(value[key]);
    return out;
  }
  return value;
}

export function canonicalJson(value) {
  return JSON.stringify(sortKeys(value));
}

export function sha256Hex(value) {
  return createHash('sha256').update(value).digest('hex');
}

export function rawPublicKey(keyObject) {
  return keyObject.export({ type: 'spki', format: 'der' }).subarray(SPKI_ED25519_PREFIX.length).toString('base64');
}

export function publicKeyFromPem(privateKeyPem) {
  return rawPublicKey(createPublicKey(createPrivateKey(privateKeyPem)));
}

export function keyIdOf(publicKey) {
  return `k_${sha256Hex(publicKey).slice(0, 16)}`;
}

export function fingerprintOf(publicKey) {
  return sha256Hex(Buffer.from(publicKey, 'base64')).slice(0, 32).toUpperCase().match(/.{4}/g).join(' ');
}

export function generatePair() {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  return { publicKey: rawPublicKey(publicKey), privateKeyPem: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString() };
}

export function signValue(value, privateKeyPem) {
  const publicKey = publicKeyFromPem(privateKeyPem);
  return { alg: 'ed25519', keyId: keyIdOf(publicKey), publicKey, value: sign(null, Buffer.from(canonicalJson(value)), createPrivateKey(privateKeyPem)).toString('base64') };
}

export function verifyValue(value, signature) {
  const key = createPublicKey({ key: Buffer.concat([SPKI_ED25519_PREFIX, Buffer.from(signature.publicKey, 'base64')]), format: 'der', type: 'spki' });
  return keyIdOf(signature.publicKey) === signature.keyId && verify(null, Buffer.from(canonicalJson(value)), key, Buffer.from(signature.value, 'base64'));
}

export function publicKeyFile(publicKey) {
  return { kind: 'trebello-public-key', formatVersion: 1, keyId: keyIdOf(publicKey), publicKey, fingerprint: fingerprintOf(publicKey) };
}
