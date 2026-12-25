// The private tool card: one encrypted file (AES-256-GCM), site/vault.bin = iv (12 bytes) + ciphertext + tag (16 bytes).
//   node tools/vault.js seal <fragment.html> <out.bin> <keyfile>   seals the fragment; makes the key file if it is not there
//   node tools/vault.js open <in.bin> <keyfile>                    prints the fragment
// The fragment and the key file never go into the repository. Keep them outside site/ and tools/.
// The key file holds 32 random bytes as base64url (43 characters); the unlock link is <site>/#k=<those 43 characters>.
const fs = require('fs'), crypto = require('crypto');
const [cmd, a, b, c] = process.argv.slice(2);
const b64u = buf => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const readKey = f => { const k = Buffer.from(fs.readFileSync(f, 'utf8').trim().replace(/-/g, '+').replace(/_/g, '/'), 'base64'); if (k.length !== 32) throw new Error('the key must be 32 bytes'); return k; };
if (cmd === 'seal' && a && b && c) {
  if (!fs.existsSync(c)) fs.writeFileSync(c, b64u(crypto.randomBytes(32)) + '\n', { mode: 0o600 });
  const iv = crypto.randomBytes(12), ci = crypto.createCipheriv('aes-256-gcm', readKey(c), iv);
  const out = Buffer.concat([iv, ci.update(fs.readFileSync(a)), ci.final(), ci.getAuthTag()]);
  fs.writeFileSync(b, out); console.log('sealed', out.length, 'bytes');
} else if (cmd === 'open' && a && b) {
  const buf = fs.readFileSync(a), de = crypto.createDecipheriv('aes-256-gcm', readKey(b), buf.subarray(0, 12));
  de.setAuthTag(buf.subarray(buf.length - 16));
  process.stdout.write(Buffer.concat([de.update(buf.subarray(12, buf.length - 16)), de.final()]));
} else { console.error('usage: node tools/vault.js seal <fragment.html> <out.bin> <keyfile> | open <in.bin> <keyfile>'); process.exit(1); }
