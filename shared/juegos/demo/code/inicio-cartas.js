for (const id of Object.keys(PortadasBaraja)) Mesa.registrar(id, {});
await Mesa.iniciar({ tema: 'baraja', titulo: T['demo.baraja'], lema: T['demo.baraja.l'] });
