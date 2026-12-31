const RONDAS = Uint32Array.from(
  (
    '428a2f98 71374491 b5c0fbcf e9b5dba5 3956c25b 59f111f1 923f82a4 ab1c5ed5 d807aa98 12835b01 243185be 550c7dc3 72be5d74 80deb1fe 9bdc06a7 c19bf174 ' +
    'e49b69c1 efbe4786 0fc19dc6 240ca1cc 2de92c6f 4a7484aa 5cb0a9dc 76f988da 983e5152 a831c66d b00327c8 bf597fc7 c6e00bf3 d5a79147 06ca6351 14292967 ' +
    '27b70a85 2e1b2138 4d2c6dfc 53380d13 650a7354 766a0abb 81c2c92e 92722c85 a2bfe8a1 a81a664b c24b8b70 c76c51a3 d192e819 d6990624 f40e3585 106aa070 ' +
    '19a4c116 1e376c08 2748774c 34b0bcb5 391c0cb3 4ed8aa4a 5b9cca4f 682e6ff3 748f82ee 78a5636f 84c87814 8cc70208 90befffa a4506ceb bef9a3f7 c67178f2'
  )
    .split(' ')
    .map((palabra) => parseInt(palabra, 16)),
);
const INICIO = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
const TAMANO_DE_BLOQUE = 64;
const OPCIONES_DE_CODIGO = ['15', '30', '60', 'again'];

function girar(valor, bits) {
  return (valor >>> bits) | (valor << (32 - bits));
}

function sha256(bytes) {
  const largo = Math.ceil((bytes.length + 9) / TAMANO_DE_BLOQUE) * TAMANO_DE_BLOQUE;
  const relleno = new Uint8Array(largo);
  relleno.set(bytes);
  relleno[bytes.length] = 0x80;
  const vista = new DataView(relleno.buffer);
  vista.setUint32(largo - 8, Math.floor(bytes.length / 0x20000000));
  vista.setUint32(largo - 4, bytes.length << 3);
  const suma = Uint32Array.from(INICIO);
  const w = new Uint32Array(64);
  for (let bloque = 0; bloque < largo; bloque += TAMANO_DE_BLOQUE) {
    for (let i = 0; i < 16; i += 1) w[i] = vista.getUint32(bloque + i * 4);
    for (let i = 16; i < 64; i += 1) {
      const s0 = girar(w[i - 15], 7) ^ girar(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = girar(w[i - 2], 17) ^ girar(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = w[i - 16] + s0 + w[i - 7] + s1;
    }
    let [a, b, c, d, e, f, g, h] = suma;
    for (let i = 0; i < 64; i += 1) {
      const t1 = (h + (girar(e, 6) ^ girar(e, 11) ^ girar(e, 25)) + ((e & f) ^ (~e & g)) + RONDAS[i] + w[i]) | 0;
      const t2 = ((girar(a, 2) ^ girar(a, 13) ^ girar(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      [a, b, c, d, e, f, g, h] = [(t1 + t2) | 0, a, b, c, (d + t1) | 0, e, f, g];
    }
    [a, b, c, d, e, f, g, h].forEach((valor, i) => {
      suma[i] += valor;
    });
  }
  const salida = new DataView(new ArrayBuffer(32));
  suma.forEach((valor, i) => salida.setUint32(i * 4, valor));
  return new Uint8Array(salida.buffer);
}

function hmacSha256(clave, mensaje) {
  const base = new Uint8Array(TAMANO_DE_BLOQUE);
  base.set(clave.length > TAMANO_DE_BLOQUE ? sha256(clave) : clave);
  const interior = sha256([...base.map((byte) => byte ^ 0x36), ...mensaje]);
  return sha256([...base.map((byte) => byte ^ 0x5c), ...interior]);
}

function claveValida(clave) {
  return typeof clave === 'string' && /^[0-9a-f]{64}$/.test(clave);
}

function codigoDeDesbloqueo(clave, reto, opcion) {
  if (!claveValida(clave) || !/^\d{6}$/.test(reto) || !OPCIONES_DE_CODIGO.includes(opcion)) return null;
  const bytes = clave.match(/../g).map((par) => parseInt(par, 16));
  const mensaje = [...`couto-unlock-v1|${reto}|${opcion}`].map((letra) => letra.charCodeAt(0));
  const numero = new DataView(hmacSha256(bytes, mensaje).buffer).getUint32(0) & 0x7fffffff;
  return String(numero % 100000000).padStart(8, '0');
}
