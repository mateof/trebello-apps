for (const id of Object.keys(PortadasTablero)) if (id !== 'adorno') Mesa.registrar(id, {});
await Mesa.iniciar({ tema: 'tablero', titulo: T['demo.tablero'], lema: T['demo.tablero.l'] });
