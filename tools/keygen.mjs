import { writeFileSync } from 'node:fs';
import { generatePair, publicKeyFile } from './lib.mjs';

const [privatePath, publicPath = 'keys/catalog.pub.json'] = process.argv.slice(2);
if (!privatePath) {
  console.error('Usage: node tools/keygen.mjs <private-key.pem> [keys/catalog.pub.json]');
  process.exit(1);
}
const pair = generatePair();
writeFileSync(privatePath, pair.privateKeyPem, { mode: 0o600, flag: 'wx' });
const file = publicKeyFile(pair.publicKey);
writeFileSync(publicPath, `${JSON.stringify(file, null, 2)}\n`);
console.log(`Private key: ${privatePath} (keep it secret, never commit it)`);
console.log(`Public key: ${publicPath}`);
console.log(`Key id: ${file.keyId}`);
console.log(`Fingerprint: ${file.fingerprint}`);
