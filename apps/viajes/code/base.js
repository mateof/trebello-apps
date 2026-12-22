const SCHEMA = {"viajes":{"nombre":{"type":"string",label:T.fNombre,"required":true},"destino":{"type":"string",label:T.fDestino},"inicio":{"type":"datetime",label:T.fInicio,"format":"date"},"fin":{"type":"datetime",label:T.fFin,"format":"date"},"estado":{"type":"enum",label:T.fEstado,values:[T.vIdea,T.vPlanning,T.vBooked,T.vOngoing,T.vFinished,T.vCancelled],default:T.vPlanning},"portada":{"type":"file",label:T.fPortada},"presupuesto":{"type":"money",label:T.fPresupuesto},"infoUtil":{"type":"text",label:T.fInfoUtil,"format":"markdown"},"notas":{"type":"text",label:T.fNotas,"format":"markdown"}},"viajeros":{"nombre":{"type":"string",label:T.fNombre,"required":true},"nacimiento":{"type":"datetime",label:T.fNacimiento,"format":"date"},"telefono":{"type":"string",label:T.fTelefono,"format":"phone"},"alergias":{"type":"text",label:T.fAlergias},"medicacion":{"type":"text",label:T.fMedicacion},"tallas":{"type":"string",label:T.fTallas},"color":{"type":"string",label:T.fColor,"format":"color"},"notas":{"type":"text",label:T.fNotas}},"transportes":{"titulo":{"type":"string",label:T.fTransportesTitulo,"required":true},"viaje":{"type":"relation",label:T.fTransportesViaje,"required":true,"to":"viajes"},"tipo":{"type":"enum",label:T.fTipo,values:[T.vFlight,T.vTrain,T.vBus,T.vBoat,T.vRentalCar,T.vTransfer,T.vOther],default:T.vFlight},"compania":{"type":"string",label:T.fCompania},"numero":{"type":"string",label:T.fNumero},"origen":{"type":"string",label:T.fOrigen},"destino":{"type":"string",label:T.fDestino},"salida":{"type":"datetime",label:T.fSalida,"format":"datetime"},"llegada":{"type":"datetime",label:T.fLlegada,"format":"datetime"},"localizador":{"type":"string",label:T.fTransportesLocalizador},"terminal":{"type":"string",label:T.fTerminal},"asientos":{"type":"string",label:T.fAsientos},"pasajeros":{"type":"string",label:T.fPasajeros},"equipaje":{"type":"string",label:T.fEquipaje},"checkinAbre":{"type":"datetime",label:T.fCheckinAbre,"format":"datetime"},"checkinHecho":{"type":"boolean",label:T.fCheckinHecho,"default":false},"billete":{"type":"file",label:T.fBillete},"enlace":{"type":"string",label:T.fTransportesEnlace,"format":"url"},"precio":{"type":"money",label:T.fTransportesPrecio},"notas":{"type":"text",label:T.fNotas}},"alojamientos":{"nombre":{"type":"string",label:T.fNombre},"viaje":{"type":"relation",label:T.fAlojamientosViaje,"required":true,"to":"viajes"},"tipo":{"type":"enum",label:T.fTipo,values:[T.vHotel,T.vApartment,T.vCottage,T.vCampsite,T.vHostel,T.vFriends,T.vOther],default:T.vHotel},"entrada":{"type":"datetime",label:T.fCheckIn,"format":"date"},"salida":{"type":"datetime",label:T.fCheckOut,"format":"date"},"horaEntrada":{"type":"string",label:T.fHoraEntrada},"horaSalida":{"type":"string",label:T.fHoraSalida},"pegarMaps":{"type":"text",label:T.fPegarMaps},"direccion":{"type":"string",label:T.fDireccion},"mapsUrl":{"type":"string",label:T.fMapsUrl,"format":"url"},"lat":{"type":"number",label:T.fLat},"lng":{"type":"number",label:T.fLng},"estadoMapa":{"type":"enum",label:T.fEstadoMapa,values:[T.vLocated,T.vNoCoords]},"importado":{"type":"text",label:T.fImportado},"localizador":{"type":"string",label:T.fAlojamientosLocalizador},"telefono":{"type":"string",label:T.fTelefono,"format":"phone"},"email":{"type":"string",label:T.fEmail,"format":"email"},"enlace":{"type":"string",label:T.fAlojamientosEnlace,"format":"url"},"web":{"type":"string",label:T.fWeb,"format":"url"},"reserva":{"type":"file",label:T.fReserva},"precio":{"type":"money",label:T.fAlojamientosPrecio},"pago":{"type":"enum",label:T.fPago,values:[T.vPaid,T.vPayPending,T.vPayThere],default:T.vPaid},"cancelacionHasta":{"type":"datetime",label:T.fCancelacionHasta,"format":"datetime"},"regimen":{"type":"enum",label:T.fRegimen,values:[T.vRoomOnly,T.vBreakfast,T.vHalfBoard,T.vFullBoard,T.vAllInclusive]},"wifi":{"type":"string",label:T.fWifi},"notas":{"type":"text",label:T.fNotas}},"lugares":{"nombre":{"type":"string",label:T.fNombre},"viaje":{"type":"relation",label:T.fLugaresViaje,"required":true,"to":"viajes"},"categoria":{"type":"enum",label:T.fCategoria,values:[T.vMonument,T.vMuseum,T.vNature,T.vBeach,T.vRestaurant,T.vShopping,T.vActivity,T.vViewpoint,T.vPlayground,T.vShow,T.vOther],default:T.vOther},"dia":{"type":"datetime",label:T.fDia,"format":"date"},"cuando":{"type":"datetime",label:T.fCuando,"format":"datetime"},"orden":{"type":"integer",label:T.fOrden},"prioridad":{"type":"enum",label:T.fPrioridad,values:[T.vMustSee,T.vIfTime,T.vOptional],default:T.vIfTime},"estado":{"type":"enum",label:T.fEstado,values:[T.vToVisit,T.vVisited,T.vDiscarded],default:T.vToVisit},"pegarMaps":{"type":"text",label:T.fPegarMaps},"direccion":{"type":"string",label:T.fDireccion},"mapsUrl":{"type":"string",label:T.fMapsUrl,"format":"url"},"lat":{"type":"number",label:T.fLat},"lng":{"type":"number",label:T.fLng},"estadoMapa":{"type":"enum",label:T.fEstadoMapa,values:[T.vLocated,T.vNoCoords]},"importado":{"type":"text",label:T.fImportado},"horario":{"type":"string",label:T.fHorario},"duracion":{"type":"string",label:T.fDuracion},"precio":{"type":"money",label:T.fLugaresPrecio},"reservaNecesaria":{"type":"boolean",label:T.fReservaNecesaria,"default":false},"entradas":{"type":"file",label:T.fEntradas},"web":{"type":"string",label:T.fWeb,"format":"url"},"foto":{"type":"file",label:T.fFoto},"notas":{"type":"text",label:T.fNotas}},"rutas":{"titulo":{"type":"string",label:T.fRutasTitulo,"required":true},"viaje":{"type":"relation",label:T.fRutasViaje,"to":"viajes"},"fecha":{"type":"datetime",label:T.fFecha,"format":"date"},"modo":{"type":"enum",label:T.fModo,values:[T.vWalking,T.vDriving,T.vTransit,T.vCycling],default:T.vWalking},"enlaceMaps":{"type":"string",label:T.fEnlaceMaps,"format":"url"},"paradas":{"type":"text",label:T.fParadas},"numParadas":{"type":"integer",label:T.fNumParadas},"distanciaKm":{"type":"number",label:T.fDistanciaKm},"clave":{"type":"string",label:T.fClave},"notas":{"type":"text",label:T.fNotas}},"documentos":{"titulo":{"type":"string",label:T.fDocumentosTitulo,"required":true},"tipo":{"type":"enum",label:T.fTipo,values:[T.vIdCard,T.vPassport,T.vVisa,T.vTravelInsurance,T.vEhic,T.vDrivingLicence,T.vCarBooking,T.vTickets,T.vVaccines,T.vMinorConsent,T.vOther],default:T.vOther},"viaje":{"type":"relation",label:T.fDocumentosViaje,"to":"viajes"},"persona":{"type":"relation",label:T.fDocumentosPersona,"to":"viajeros"},"caduca":{"type":"datetime",label:T.fCaduca,"format":"date"},"archivo":{"type":"file",label:T.fArchivo},"enlace":{"type":"string",label:T.fDocumentosEnlace,"format":"url"},"notas":{"type":"text",label:T.fNotas}},"equipaje":{"objeto":{"type":"string",label:T.fObjeto,"required":true},"categoria":{"type":"enum",label:T.fCategoria,values:[T.vPapers,T.vClothes,T.vShoes,T.vToiletries,T.vFirstAid,T.vElectronics,T.vKids,T.vSwim,T.vSnacks,T.vOthers],default:T.vOthers},"persona":{"type":"relation",label:T.fEquipajePersona,"to":"viajeros"},"cantidad":{"type":"integer",label:T.fCantidad,"default":1},"hecho":{"type":"boolean",label:T.fHecho,"default":false},"viaje":{"type":"relation",label:T.fEquipajeViaje,"to":"viajes"},"plantilla":{"type":"boolean",label:T.fPlantilla,"default":false},"notas":{"type":"string",label:T.fNotas}},"notas":{"titulo":{"type":"string",label:T.fNotasTitulo,"required":true},"viaje":{"type":"relation",label:T.fNotasViaje,"to":"viajes"},"texto":{"type":"text",label:T.fTexto,"format":"markdown"},"tipo":{"type":"enum",label:T.fTipo,values:[T.vIdea,T.vInfo,T.vImportant,T.vMemory],default:T.vInfo},"fijada":{"type":"boolean",label:T.fFijada,"default":false},"foto":{"type":"file",label:T.fFoto}},"tareas":{"tarea":{"type":"string",label:T.fTarea,"required":true},"viaje":{"type":"relation",label:T.fTareasViaje,"to":"viajes"},"responsable":{"type":"relation",label:T.fResponsable,"to":"viajeros"},"fechaLimite":{"type":"datetime",label:T.fFechaLimite,"format":"date"},"hecha":{"type":"boolean",label:T.fHecha,"default":false},"notas":{"type":"text",label:T.fNotas}},"contactos":{"nombre":{"type":"string",label:T.fNombre,"required":true},"tipo":{"type":"enum",label:T.fTipo,values:[T.vEmergency,T.vEmbassy,T.vTravelInsurance,T.vLodging,T.vDoctor,T.vGuide,T.vTaxi,T.vCarHire,T.vFamily,T.vOther],default:T.vOther},"viaje":{"type":"relation",label:T.fContactosViaje,"to":"viajes"},"telefono":{"type":"string",label:T.fTelefono,"format":"phone"},"email":{"type":"string",label:T.fEmail,"format":"email"},"direccion":{"type":"string",label:T.fDireccion},"web":{"type":"string",label:T.fWeb,"format":"url"},"notas":{"type":"text",label:T.fNotas}}};
const tb = trebello;
const LOC = tb.context.locale === 'en' ? 'en-GB' : tb.context.locale === 'gl' ? 'gl-ES' : 'es-ES';
const DAY = 86400000;
function el(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'style') e.style.cssText = v;
    else if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
async function all(col, opts) {
  const out = [];
  let cursor;
  do {
    const page = await tb.records.list(col, { ...(opts || {}), limit: 200, cursor });
    out.push(...page.items);
    cursor = page.cursor;
  } while (cursor && out.length < 3000);
  return out;
}
function dayKey(ms) {
  const d = new Date(ms);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function keyToDate(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
const INTL = Intl.DateTimeFormat.supportedLocalesOf([LOC]).length > 0;
const NUM_LOC = Intl.NumberFormat.supportedLocalesOf([LOC]).length ? LOC : 'es-ES';
const say = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => (k in values ? values[k] : m));
const fmtTime = ms => INTL ? new Date(ms).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }) : new Date(ms).toTimeString().slice(0, 5);
function fmtDate(ms, o) {
  o = o || { day: 'numeric', month: 'short' };
  const d = new Date(ms);
  if (INTL) return d.toLocaleDateString(LOC, o);
  let s = String(d.getDate());
  if (o.month) s = say(o.month === 'long' ? T.dayMonth : T.dayMonthShort, { d: s, m: (o.month === 'long' ? T.months : T.monthsShort).split(',')[d.getMonth()] });
  if (o.year) s = say(T.withYear, { date: s, y: d.getFullYear() });
  if (o.weekday) s = say(T.withWeekday, { w: (o.weekday === 'long' ? T.weekdays : T.weekdaysShort).split(',')[(d.getDay() + 6) % 7], date: s });
  return s;
}
function emptyState(text) { return el('div', { class: 't-card', style: 'padding:24px;text-align:center' }, text); }
const STYLE = el('style', {}, `
  .v-head{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:14px}
  .v-title{font-size:1.3em;font-weight:700;margin:0}
  .v-pill{display:inline-block;padding:2px 8px;border-radius:999px;background:var(--t-accent-soft);color:var(--t-fg);font-size:.8em;margin-right:4px}
  .v-muted{color:var(--t-muted);font-size:.88em}
  .v-btn{font:inherit;padding:6px 12px;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);cursor:pointer}
  .v-btn.primary{background:var(--t-accent);color:#fff;border-color:transparent}
  .v-input{font:inherit;padding:7px 10px;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);width:100%;box-sizing:border-box}
`);
function parseMaps(input) {
  const raw = String(input || '').trim();
  let dec = raw;
  try { dec = decodeURIComponent(raw.replace(/\+/g, ' ')); } catch (e) {}
  const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const urlMatch = raw.match(/https?:\/\/\S+/);
  const url = urlMatch ? urlMatch[0] : null;
  const short = url && /^(https?:\/\/)(maps\.app\.goo\.gl|goo\.gl\/maps)\//.test(url) ? url : null;
  let lat, lng;
  const m = dec.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)
    || dec.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
    || dec.match(/[?&](?:q|query|ll|center|destination)=(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/)
    || dec.match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/);
  if (m) { lat = +m[1]; lng = +m[2]; }
  else {
    const d = dec.match(/(\d{1,2})°\s*(\d{1,2})['′]\s*([\d.]+)["″]?\s*([NS])[\s,]+(\d{1,3})°\s*(\d{1,2})['′]\s*([\d.]+)["″]?\s*([EWO])/i);
    if (d) {
      lat = (+d[1] + d[2] / 60 + d[3] / 3600) * (/s/i.test(d[4]) ? -1 : 1);
      lng = (+d[5] + d[6] / 60 + d[7] / 3600) * (/[wo]/i.test(d[8]) ? -1 : 1);
    }
  }
  if (lat != null && (Math.abs(lat) > 90 || Math.abs(lng) > 180)) { lat = undefined; lng = undefined; }
  let name = null, address = null;
  const p = dec.match(/\/maps\/place\/([^/@?]+)/);
  if (p) name = p[1].trim();
  const textLines = lines.filter(l => !/^https?:\/\//.test(l) && !/^-?\d{1,2}\.\d+\s*,/.test(l) && !/^\d{1,2}°/.test(l));
  if (!name && textLines.length) name = textLines[0].slice(0, 120);
  if (textLines.length > 1) address = textLines.slice(1).join(', ').slice(0, 300);
  if (lat != null) { lat = Math.round(lat * 1e6) / 1e6; lng = Math.round(lng * 1e6) / 1e6; }
  return { lat, lng, name, address, url, short };
}
