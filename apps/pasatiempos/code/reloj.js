const Reloj = (() => {
  function crear({ inicial = 0, alTic = () => {}, ahora = () => performance.now() } = {}) {
    const motivos = new Set();
    let hecho = inicial;
    let desde = null;
    let empezado = false;
    let latido = null;
    const ms = () => hecho + (desde === null ? 0 : ahora() - desde);
    const revisar = () => {
      const corre = empezado && !motivos.size;
      if (corre && desde === null) {
        desde = ahora();
        latido = setInterval(() => alTic(ms()), 250);
      } else if (!corre && desde !== null) {
        hecho = ms();
        desde = null;
        clearInterval(latido);
      }
      alTic(ms());
    };
    return {
      ms,
      arrancar() {
        empezado = true;
        revisar();
      },
      parar(motivo) {
        motivos.add(motivo);
        revisar();
      },
      seguir(motivo) {
        motivos.delete(motivo);
        revisar();
      },
      sumar(cuanto) {
        hecho += cuanto;
        alTic(ms());
      },
      repasar: revisar,
      parado: () => motivos.size > 0,
      empezado: () => empezado,
      quitar: () => clearInterval(latido),
    };
  }

  function formato(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const horas = Math.floor(total / 3600);
    const minutos = Math.floor((total % 3600) / 60);
    const segundos = String(total % 60).padStart(2, '0');
    return horas ? `${horas}:${String(minutos).padStart(2, '0')}:${segundos}` : `${minutos}:${segundos}`;
  }

  return { crear, formato };
})();
