import { createHash, createHmac } from 'node:crypto';
import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { CLAVE, ID } from './movil.mjs';

const codigo = loadModules(ID, ['code/codigo.js']);
const hex = (bytes) => Buffer.from(bytes).toString('hex');
const ascii = (texto) => [...Buffer.from(texto, 'ascii')];
const repetido = (byte, veces) => Array.from({ length: veces }, () => byte);

test.describe(`${ID} código`, () => {
  test('gives the codes agreed with the phone for each challenge and duration, with leading zeros', () => {
    const acordados = {
      482913: { 15: '88716998', 30: '46051616', 60: '37611771', again: '05791121' },
      '000007': { 15: '25337915', 30: '98310584', 60: '83606758', again: '39701767' },
    };
    for (const [reto, codigos] of Object.entries(acordados)) for (const [opcion, esperado] of Object.entries(codigos)) expect(codigo.codigoDeDesbloqueo(CLAVE, reto, opcion), `${reto} ${opcion}`).toBe(esperado);
  });

  test('gives no code for a broken key, an incomplete challenge or an unknown duration', () => {
    for (const [clave, reto, opcion] of [[CLAVE.slice(2), '482913', '15'], [CLAVE.toUpperCase(), '482913', '15'], [undefined, '482913', '15'], [CLAVE, '48291', '15'], [CLAVE, '48291a', '15'], [CLAVE, '482913', '45']]) expect(codigo.codigoDeDesbloqueo(clave, reto, opcion)).toBeNull();
  });

  test('its SHA-256 matches the FIPS 180-4 examples and every padding length', () => {
    expect(hex(codigo.sha256([]))).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(hex(codigo.sha256(ascii('abc')))).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(hex(codigo.sha256(ascii('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')))).toBe('248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
    for (let largo = 0; largo <= 200; largo += 1) {
      const bytes = Array.from({ length: largo }, (_, i) => (i * 37 + largo) % 256);
      expect(hex(codigo.sha256(bytes)), String(largo)).toBe(createHash('sha256').update(Buffer.from(bytes)).digest('hex'));
    }
  });

  test('its HMAC matches the RFC 4231 vectors, also with a key longer than a block', () => {
    const vectores = [
      [repetido(0x0b, 20), ascii('Hi There'), 'b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7'],
      [ascii('Jefe'), ascii('what do ya want for nothing?'), '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843'],
      [repetido(0xaa, 20), repetido(0xdd, 50), '773ea91e36800e46854db8ebd09181a72959098b3ef8c122d9635514ced565fe'],
      [repetido(0xaa, 131), ascii('Test Using Larger Than Block-Size Key - Hash Key First'), '60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54'],
    ];
    for (const [clave, mensaje, esperado] of vectores) {
      expect(hex(codigo.hmacSha256(clave, mensaje))).toBe(esperado);
      expect(createHmac('sha256', Buffer.from(clave)).update(Buffer.from(mensaje)).digest('hex')).toBe(esperado);
    }
  });
});
