const MesaEstilos = (() => {
  const grano = (frecuencia, opacidad, octavas = 2, ancho = 220) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${ancho}' height='220'><filter id='r'><feTurbulence type='fractalNoise' baseFrequency='${frecuencia}' numOctaves='${octavas}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${opacidad} 0'/></filter><rect width='${ancho}' height='220' filter='url(#r)'/></svg>`)}")`;
  const PANO = grano('.85', '.42');
  const VETA = grano('.0035 .13', '.34', 4, 1400);

  return `
:root{--j:#1e7a5a;--display:Superclarendon,'Rockwell Nova',Rockwell,'Bookman Old Style','Roboto Slab','Noto Serif',Georgia,serif}
.mz,.mz [style*='--j:']{--j-honda:color-mix(in oklab,var(--j) 62%,#0c0714);--j-clara:color-mix(in oklab,var(--j) 62%,#fff);--j-tinta:light-dark(color-mix(in oklab,var(--j) 78%,#0c0714),color-mix(in oklab,var(--j) 48%,#fff));--sala:light-dark(color-mix(in oklab,var(--j) 13%,#f1e8d8),color-mix(in oklab,var(--j) 17%,#0f0c15));--sala-2:light-dark(color-mix(in oklab,var(--j) 26%,#d9cbb4),color-mix(in oklab,var(--j) 12%,#07060b));--madera:light-dark(#8a5230,#50301f);--madera-2:light-dark(#5f351d,#2c1910);--laton:light-dark(#e3bb68,#b98f47);--caja:light-dark(#fffaf0,#211c2b);--caja-2:light-dark(#f3e9d7,#2c2638);--letra:light-dark(#241a2e,#f6efe2);--letra-2:light-dark(#6a5b66,#b7abbd);--filo:light-dark(rgb(60 35 20/.16),rgb(255 255 255/.13));}
.mz{position:relative;color:var(--t-fg);font-family:var(--t-font);isolation:isolate}
.mz [hidden]{display:none!important}
.mz[data-tema=tablero],.mz[data-tema=tablero] [style*='--j:']{--display:'Avenir Next','Avenir','Century Gothic','URW Gothic',Montserrat,'Trebuchet MS',sans-serif;--madera:light-dark(#b58a5e,#5a4433);--madera-2:light-dark(#8d6540,#33251b);--laton:light-dark(#fff0d2,#8d7355)}
.mz h1,.mz h2,.mz h3{margin:0;text-wrap:balance}
.mz button{font-family:inherit}
.mz :focus-visible{outline:3px solid light-dark(#241a2e,#ffd668);outline-offset:3px;box-shadow:none}
.mz-voz{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.mz-voz p{margin:0}
.mz-ico{flex:none;display:block}
.mz-boton{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:46px;padding:.5rem 1.15rem;border-radius:14px;border:1px solid var(--filo);background:var(--caja);color:var(--letra);font-weight:650;font-size:.98rem;line-height:1.15;box-shadow:0 2px 0 var(--filo);cursor:pointer;transition:transform .16s,filter .16s,background-color .16s}
.mz-boton:hover{background:var(--caja-2)}
.mz-boton:active{transform:translateY(2px)}
.mz-boton:disabled{opacity:.5}
.mz-primario{background:linear-gradient(180deg,color-mix(in oklab,var(--j) 86%,#fff),var(--j));color:#fff;border-color:transparent;box-shadow:0 3px 0 var(--j-honda),0 12px 20px -10px var(--j),inset 0 1px 0 rgb(255 255 255/.35);text-shadow:0 1px 1px rgb(0 0 0/.25)}
.mz-primario:hover{background:linear-gradient(180deg,color-mix(in oklab,var(--j) 78%,#fff),color-mix(in oklab,var(--j) 94%,#fff))}
.mz-oro{background:linear-gradient(180deg,#ffdf85,#f1ae2c);color:#2b1a05;border-color:transparent;box-shadow:0 3px 0 #a86c10,0 14px 22px -10px rgb(0 0 0/.6),inset 0 1px 0 rgb(255 255 255/.7)}
.mz-oro:hover{background:linear-gradient(180deg,#ffe79e,#f6b83c)}
.mz-peligro{background:#c0362c;color:#fff;border-color:transparent;box-shadow:0 3px 0 #75190f}
.mz-peligro:hover{background:#cf463b}
.mz-ancho{width:100%}
.mz-grande{min-height:56px;font-size:1.1rem;border-radius:17px}
.mz-redondo{display:grid;place-items:center;width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;border:1px solid var(--filo);background:var(--caja);color:var(--letra);position:relative;flex:none}
.mz-redondo:hover{background:var(--caja-2)}
.mz-redondo.mz-invita{background:#ffd668;color:#2b1a05;border-color:#b77c14}
.mz-invita span{position:absolute;right:0;top:calc(100% + 5px);padding:.5rem .85rem;border-radius:14px 5px 14px 14px;font-weight:700;font-size:.84rem;line-height:1.2;white-space:nowrap;background:#ffd668;box-shadow:0 0 0 1px #b77c14,0 6px 12px -3px rgb(0 0 0/.5)}
.t-face{width:100%;height:100%;display:block;border-radius:50%;border:2px solid var(--a);background:color-mix(in oklab,var(--a) 38%,#fffaf0)}
.mz-campo{min-height:46px;border-radius:14px;border:1.5px solid var(--filo);background:light-dark(#fff,#17131f);color:var(--letra);padding:.4rem .9rem;font-size:1rem;width:100%}
.mz-aviso{display:inline-flex;align-items:center;gap:.35rem;padding:.2rem .6rem;border-radius:99px;font-size:.78rem;font-weight:700;background:var(--caja-2);color:var(--letra)}

.mz-salon{display:flex;flex-direction:column;gap:1.1rem;padding:2px 2px 1rem}
.mz-cartel{position:relative;overflow:hidden;border-radius:24px;padding:1.15rem 1.2rem 1.2rem;color:#fff8e8;background:radial-gradient(90% 120% at 78% -10%,rgb(255 236 180/.42),transparent 62%),${PANO},linear-gradient(160deg,color-mix(in oklab,var(--j) 92%,#fff),var(--j-honda));box-shadow:0 0 0 1px rgb(0 0 0/.25),inset 0 0 0 5px var(--madera),inset 0 0 0 7px var(--laton),inset 0 10px 40px rgb(0 0 0/.35),0 22px 34px -24px rgb(0 0 0/.7)}
.mz[data-tema=tablero] .mz-cartel{background:radial-gradient(90% 120% at 78% -10%,rgb(255 226 170/.4),transparent 62%),${VETA},linear-gradient(160deg,color-mix(in oklab,var(--j) 90%,#fff),var(--j-honda))}
.mz[data-tema=tablero] .mz-cartel::before{content:"";position:absolute;inset:0 0 0 auto;width:min(70%,640px);background:repeating-conic-gradient(rgb(30 12 4/.5) 0 25%,rgb(255 224 170/.3) 0 50%) 0 0/84px 84px;transform:perspective(420px) rotateX(38deg) scale(1.5);transform-origin:70% 100%;mask-image:linear-gradient(90deg,transparent 12%,#000 82%)}
.mz-cartel h1{font-family:var(--display);font-weight:800;font-size:clamp(1.85rem,8.4vw,3.3rem);line-height:.98;letter-spacing:-.03em;text-shadow:0 2px 0 rgb(0 0 0/.28),0 8px 22px rgb(0 0 0/.35);max-width:9ch}
.mz-cartel p{margin:.5rem 0 0;max-width:25ch;font-size:.95rem;line-height:1.35;color:rgb(255 248 232/.88)}
.mz-cartel-texto{position:relative;z-index:2;padding:.35rem .3rem 0}
.mz-cartel-pie{position:relative;z-index:2;display:flex;gap:.5rem;margin-top:1rem;flex-wrap:wrap;align-items:center}
.mz-codigo-entrada{display:flex;flex:1 1 220px;max-width:340px;border-radius:15px;background:rgb(12 6 18/.42);border:1.5px solid rgb(255 248 232/.34);padding:4px;gap:4px}
.mz-codigo-entrada:focus-within{border-color:#ffd668;background:rgb(12 6 18/.6)}
.mz-codigo-entrada input{flex:1;min-width:0;width:100%;min-height:42px;border:0;background:none;color:#fff;padding:0 .7rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;outline:none!important;box-shadow:none!important}
.mz-codigo-entrada input::placeholder{color:rgb(255 248 232/.72);letter-spacing:0;text-transform:none;font-weight:500}
.mz-codigo-entrada .mz-boton{min-height:42px;border-radius:11px;padding:.3rem .95rem}
.mz-cristal{background:rgb(12 6 18/.42);border-color:rgb(255 248 232/.3);color:#fff8e8}
.mz-cristal:hover{background:rgb(12 6 18/.62)}
.mz-yo-chip{display:inline-flex;align-items:center;gap:.45rem;min-height:44px;padding:.2rem .95rem .2rem .7rem;border-radius:99px;font-weight:650;max-width:170px}
.mz-personaje{min-height:44px;padding:.2rem .85rem .2rem .35rem;gap:.45rem;border-radius:99px;box-shadow:none;font-size:.92rem;white-space:nowrap}
.mz-mi-cara{width:34px;height:34px;flex:none;display:grid;place-items:center}
.mz-personaje-sala{grid-area:ronda;align-self:start;justify-self:end;z-index:5;margin:2px 4px 0 0}:where(:has(>.mz-ronda .mz-ver-mirones))>.mz-personaje-sala{margin-right:52px}
@media (max-width:559px){:where(:has(>.mz-ronda .mz-ver-mirones))>.mz-personaje-sala{width:44px;padding:0}:where(:has(>.mz-ronda .mz-ver-mirones))>.mz-personaje-sala>span+span{display:none}}
@media (max-width:319px){.mz-personaje-sala{width:44px;padding:0}.mz-personaje-sala>span+span{display:none}}
@media (min-width:480px) and (max-width:679px){[data-sillas=muchas]>.mz-personaje-sala{width:44px;padding:0}[data-sillas=muchas]>.mz-personaje-sala>span+span{display:none}}
.mz-mismesas{min-height:44px;padding:.2rem .8rem;border-radius:99px;box-shadow:none;font-size:.92rem}
.mz-mismesas b{min-width:22px;height:22px;padding:0 6px;border-radius:99px;display:grid;place-items:center;font-size:.78rem;background:#ffd668;color:#2b1a05}
.mz-yo-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mz-adorno{position:absolute;z-index:1;right:-14px;top:12px;width:min(46%,340px);height:130px;pointer-events:none}
.mz-adorno .naipe{position:absolute;right:38%;top:14px;--naipe:clamp(66px,20vw,104px);transform-origin:50% 130%}
.mz-adorno .naipe:nth-child(1){rotate:-27deg}.mz-adorno .naipe:nth-child(2){rotate:-9deg}.mz-adorno .naipe:nth-child(3){rotate:9deg}.mz-adorno .naipe:nth-child(4){rotate:27deg}
.mz-adorno>img{position:absolute;right:10px;top:-6px;width:min(270px,112%);filter:drop-shadow(0 10px 10px rgb(0 0 0/.35))}
.mz-tiras{display:flex;gap:.3rem;padding:4px;border-radius:16px;background:var(--t-surface-sunken);border:1px solid var(--t-border)}
.mz-tira{flex:1;min-height:44px;border:0;border-radius:12px;background:none;color:var(--t-muted);font-weight:650;padding:.3rem .5rem;display:flex;align-items:center;justify-content:center;gap:.4rem}
.mz-tira:hover{background:none;color:var(--t-fg)}
.mz-tira[aria-selected=true]{background:var(--t-surface-strong);color:var(--t-fg);box-shadow:0 1px 3px rgb(0 0 0/.2)}
.mz-tira b{min-width:21px;height:21px;padding:0 6px;border-radius:99px;display:grid;place-items:center;font-size:.75rem;background:var(--j);color:#fff}
.mz-panel{display:flex;flex-direction:column;gap:1.1rem}
.mz-panel[hidden]{display:none}
.mz-rejilla{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(142px,46%),1fr));gap:.85rem;list-style:none;margin:0;padding:0}
@media (min-width:700px){.mz-rejilla{grid-template-columns:repeat(auto-fill,minmax(188px,1fr));gap:1.15rem}}
.mz-portada{position:relative;display:block;width:100%;aspect-ratio:3/4;padding:0;border:0;border-radius:20px;overflow:hidden;background:var(--j);color:#fff;text-align:start;box-shadow:0 0 0 1px rgb(0 0 0/.18),0 1px 0 1px rgb(255 255 255/.18) inset,0 16px 24px -14px color-mix(in oklab,var(--j) 60%,#000);transform:perspective(700px) rotateX(calc(var(--gy,0)*1deg)) rotateY(calc(var(--gx,0)*1deg));transition:transform .28s cubic-bezier(.2,1.3,.4,1),box-shadow .25s}
.mz-portada:hover{background:var(--j)}
.mz-portada:active{transform:scale(.97)}
.mz-portada img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mz-portada::after{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(60% 50% at calc(50% + var(--gx,0)*4%) calc(16% - var(--gy,0)*3%),rgb(255 255 255/.24),transparent 70%);pointer-events:none}
@media (hover:hover){.mz-portada:hover{box-shadow:0 0 0 1px rgb(0 0 0/.18),0 30px 34px -18px color-mix(in oklab,var(--j) 60%,#000)}}
.mz-portada-pie{position:absolute;inset:auto 0 0;padding:2.6rem .8rem .7rem;background:linear-gradient(0deg,var(--j-honda) 34%,color-mix(in oklab,var(--j-honda) 82%,transparent) 62%,transparent)}
.mz-portada-pie strong{display:block;font-family:var(--display);font-weight:800;font-size:1.22rem;line-height:1.02;letter-spacing:-.02em}
.mz-portada-pie small{display:flex;align-items:center;gap:.3rem;margin-top:.3rem;font-size:.8rem;font-weight:600;color:rgb(255 255 255/.86)}
.mz-viva{position:absolute;top:.6rem;left:.6rem;z-index:2;display:flex;align-items:center;gap:.35rem;padding:.22rem .6rem;border-radius:99px;background:rgb(12 6 18/.74);font-size:.76rem;font-weight:700}
.mz-viva::before{content:"";width:8px;height:8px;border-radius:50%;background:#66e08a;box-shadow:0 0 0 3px rgb(102 224 138/.28)}
.mz-titulillo{display:flex;align-items:center;gap:.5rem;font-size:1.04rem;font-weight:750;letter-spacing:-.01em}
.mz-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr));gap:.7rem;list-style:none;margin:0;padding:0}
.mz-ficha{display:grid;grid-template-columns:62px 1fr auto;gap:.1rem .8rem;align-items:center;padding:.6rem;border-radius:18px;background:var(--t-surface-strong);border:1px solid var(--t-border);box-shadow:0 8px 16px -14px rgb(0 0 0/.5)}
.mz-ficha>img{grid-row:1/3;width:62px;aspect-ratio:1;object-fit:cover;object-position:50% 25%;border-radius:12px;background:var(--j)}
.mz-ficha strong{align-self:end;line-height:1.2}
.mz-ficha-gente{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;color:var(--t-muted);font-size:.82rem;align-self:start;min-width:0}
.mz-ficha .mz-boton{grid-row:1/3;grid-column:3;min-height:44px;padding:.4rem .9rem}
.mz-puestos{display:inline-flex}
.mz-puestos i{width:25px;height:25px;border-radius:50%;display:grid;place-items:center;font:700 .66rem/1 var(--t-font);color:#fff;background:var(--a,#888);box-shadow:0 0 0 2px var(--t-surface-strong)}
.mz-puestos i+i{margin-left:-6px}
.mz-puestos i.mz-hueco{background:var(--t-surface-sunken);box-shadow:inset 0 0 0 1.5px var(--t-border-strong,var(--t-border)),0 0 0 2px var(--t-surface-strong)}
.mz-nada{display:flex;flex-direction:column;align-items:center;gap:.6rem;padding:2rem 1rem;text-align:center;color:var(--t-muted)}
.mz-nada img{width:104px;height:138px;object-fit:cover;border-radius:14px;rotate:-5deg;box-shadow:0 14px 20px -12px rgb(0 0 0/.5)}
.mz-nada p{margin:0;max-width:34ch}
.mz-mia{grid-template-columns:62px 1fr}.mz-mia>.mz-dos{grid-column:1/-1;margin-top:.5rem;flex-wrap:nowrap}.mz-mia>.mz-dos .mz-boton{grid-area:auto;flex:1 1 0}
.mz-mia .mz-ficha-gente{gap:.3rem .5rem}
.mz-mia-quien{flex:1 1 100%;overflow-wrap:anywhere}
.mz-aviso.mz-mia-toca{background:#ffd668;color:#2b1a05}
.mz-sigue{background:linear-gradient(110deg,color-mix(in oklab,var(--j) 20%,var(--t-surface-strong)),var(--t-surface-strong) 75%);border-color:color-mix(in oklab,var(--j) 45%,var(--t-border))}
.mz-filtros{display:flex;gap:.4rem;overflow-x:auto;scrollbar-width:none;padding:3px}
.mz-filtro{white-space:nowrap;min-height:44px;border-radius:99px;padding:.3rem .95rem;border:1px solid var(--t-border);background:var(--t-surface-strong);font-weight:600}
.mz-filtro[aria-pressed=true]{background:var(--j);border-color:transparent;color:#fff}
.mz-podio{display:grid;grid-template-columns:repeat(3,1fr);align-items:end;gap:.5rem;max-width:520px;margin:.4rem auto 0;width:100%;list-style:none;padding:0}
.mz-podio li{display:flex;flex-direction:column;align-items:center;gap:.35rem;min-width:0;text-align:center}
.mz-podio strong{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mz-podio li:nth-child(1){order:2}.mz-podio li:nth-child(2){order:1}.mz-podio li:nth-child(3){order:3}
.mz-peldano{width:100%;border-radius:16px 16px 6px 6px;padding:.55rem .3rem;color:#fff;background:linear-gradient(180deg,color-mix(in oklab,var(--j) 80%,#fff),var(--j-honda));font-weight:700;box-shadow:inset 0 2px 0 rgb(255 255 255/.35)}
.mz-peldano b{display:block;font:800 1.7rem/1 var(--display)}
.mz-peldano small{font-size:.76rem;font-weight:600;opacity:.92}
.mz-podio li:nth-child(1) .mz-peldano{min-height:122px}.mz-podio li:nth-child(2) .mz-peldano{min-height:96px}.mz-podio li:nth-child(3) .mz-peldano{min-height:80px}
.mz-tabla{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.mz-tabla th{font-size:.76rem;color:var(--t-muted);font-weight:650;text-align:end;padding:.4rem .5rem}
.mz-tabla td{padding:.6rem .5rem;border-top:1px solid var(--t-border);text-align:end}
.mz-tabla :is(th,td):nth-child(2){text-align:start}
.mz-tabla td:has(.mz-cara){position:relative;padding-left:34px}.mz-tabla .mz-cara{position:absolute;left:0;top:50%;translate:0 -50%;font-size:.62rem;box-shadow:none}
.mz-tabla :is(th,td):nth-child(1){text-align:center;width:2.4rem}
.mz-historia{display:flex;flex-direction:column;list-style:none;margin:0;padding:0}
.mz-historia li{display:grid;grid-template-columns:44px 1fr auto;gap:.7rem;align-items:center;padding:.6rem .1rem;border-top:1px solid var(--t-border)}
.mz-historia img{width:44px;height:44px;border-radius:10px;object-fit:cover;object-position:50% 25%;background:var(--j)}
.mz-historia small{color:var(--t-muted)}
.mz-historia p{margin:0;line-height:1.3}

.mz-hoja{position:fixed;inset:var(--hoja-arriba,0px) 0 var(--hoja-abajo,0px);width:100%;height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;color:var(--letra);overflow:hidden;overscroll-behavior:contain}
.mz-hoja[open]{display:flex;align-items:flex-end;justify-content:center}
.mz-hoja::backdrop{background:rgb(12 7 18/.58);overflow:hidden;overscroll-behavior:contain}
.mz-hoja-caja{display:flex;flex-direction:column;width:min(100%,560px);max-height:calc(var(--hoja-alto,90vh) - 14px);background:var(--caja);border-radius:26px 26px 0 0;box-shadow:0 -20px 60px rgb(0 0 0/.4),inset 0 1px 0 rgb(255 255 255/.25);overflow:hidden}
.mz-hoja-asa{align-self:center;width:42px;height:5px;margin:.55rem 0 0;border-radius:99px;background:var(--filo)}
.mz-hoja-cab{display:flex;align-items:center;gap:.6rem;padding:.6rem .9rem .5rem 1.2rem;border-right:var(--hoja-tapa,0px) solid transparent}
.mz-hoja-cab h2{flex:1;font-family:var(--display);font-weight:800;font-size:1.32rem;letter-spacing:-.02em}
.mz-hoja-cuerpo{overflow-y:auto;overscroll-behavior:contain;padding:.2rem 1.2rem 1.2rem;display:flex;flex-direction:column;gap:1rem;line-height:1.5}
.mz-hoja-cuerpo:empty{display:none}
.mz-hoja-cuerpo h3{font-size:1.02rem;margin:.4rem 0 -.5rem}
.mz-hoja-cuerpo p{margin:0}
.mz-hoja-cuerpo ul:not(.mz-lista){margin:0;padding-left:1.15rem;display:flex;flex-direction:column;gap:.35rem}
.mz-hoja-pie{display:flex;gap:.6rem;padding:.8rem 1.2rem calc(1rem + env(safe-area-inset-bottom,0px));border-top:1px solid var(--filo)}
.mz-hoja-pie>*{flex:1}
@media (min-width:640px){.mz-hoja[open]{align-items:center}.mz-hoja-caja{border-radius:26px;max-height:calc(var(--hoja-alto,90vh) - 40px)}.mz-hoja-asa{display:none}.mz-hoja-cab{padding-top:1rem}.mz-hoja-corta .mz-hoja-caja{width:min(100%,430px)}}
@media (prefers-reduced-motion:no-preference){
.mz-hoja[open] .mz-hoja-caja{animation:mz-sube .38s cubic-bezier(.2,1.1,.3,1)}
.mz-hoja[open]::backdrop{animation:mz-luz .25s}
.mz-hoja.mz-se-va{display:flex;align-items:flex-end;justify-content:center;z-index:70;pointer-events:none;animation:mz-se-apaga .17s both}
.mz-se-va .mz-hoja-caja{animation:mz-baja .17s ease-in both}
}
@media (prefers-reduced-motion:no-preference) and (min-width:640px){.mz-hoja.mz-se-va{align-items:center}}
@keyframes mz-sube{from{translate:0 70px;opacity:0}}
@keyframes mz-baja{to{translate:0 40px;opacity:0}}
@keyframes mz-se-apaga{from{background:rgb(12 7 18/.58)}to{background:rgb(12 7 18/0)}}
@keyframes mz-luz{from{opacity:0}}
.mz-presenta{position:relative;margin:0 -1.2rem;padding:1.1rem 1.2rem;display:grid;grid-template-columns:118px 1fr;gap:1rem;align-items:center;color:#fff;background:${PANO},linear-gradient(150deg,var(--j),var(--j-honda))}
.mz-presenta img{width:118px;aspect-ratio:3/4;object-fit:cover;border-radius:14px;rotate:-3deg;background:var(--j);box-shadow:0 0 0 3px rgb(255 255 255/.85),0 14px 20px -8px rgb(0 0 0/.6)}
.mz-presenta p{font-size:.95rem;line-height:1.4}
.mz-presenta .mz-datos{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.6rem}
.mz-presenta .mz-aviso{background:rgb(12 6 18/.42);color:#fff}
.mz-pila{display:flex;flex-direction:column;gap:.6rem}
.mz-hoja-pie .mz-boton,.mz-dos .mz-boton{padding-inline:.6rem;white-space:nowrap}
.mz-dos{display:flex;flex-wrap:wrap;gap:.6rem}.mz-dos>*{flex:1 1 auto}
.mz-grupo{border:0;margin:0;padding:0;min-width:0;display:flex;flex-direction:column;gap:.45rem}
.mz-grupo legend,.mz-etiqueta{padding:0;margin-bottom:.45rem;font-weight:700;font-size:.92rem}
.mz-grupo small,.mz-fila small{color:var(--letra-2);font-weight:450;line-height:1.35}
.mz-segmentos{display:flex;flex-wrap:wrap;gap:.4rem}
.mz-segmento{position:relative;flex:1 0 auto}
.mz-segmento input{position:absolute;inset:0;width:100%;height:100%;min-height:0;opacity:0;cursor:pointer;margin:0}
.mz-segmento span{display:grid;place-items:center;min-height:46px;min-width:52px;padding:.3rem .85rem;border-radius:14px;border:1.5px solid var(--filo);background:light-dark(#fff,#17131f);font-weight:650;text-align:center;transition:background-color .15s}
.mz-segmento input:checked+span{background:var(--j);border-color:var(--j-honda);color:#fff;box-shadow:inset 0 2px 5px rgb(0 0 0/.25)}
.mz-segmento input:focus-visible+span{outline:3px solid light-dark(#241a2e,#ffd668);outline-offset:2px}
.mz-segmento input:disabled+span{opacity:.45}
.mz-fila{display:flex;align-items:center;gap:.8rem;min-height:48px;position:relative;cursor:pointer}
.mz-fila>span:first-child{flex:1;display:flex;flex-direction:column;font-weight:650}
.mz-fila input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;margin:0}
.mz-palanca{width:54px;height:32px;border-radius:99px;background:light-dark(#cdbfae,#4a4257);position:relative;flex:none;transition:background-color .2s}
.mz-palanca::after{content:"";position:absolute;left:4px;top:4px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgb(0 0 0/.35);transition:translate .25s cubic-bezier(.3,1.5,.5,1)}
.mz-fila input:checked~.mz-palanca{background:var(--j)}
.mz-fila input:checked~.mz-palanca::after{translate:22px 0}
.mz-fila input:focus-visible~.mz-palanca{outline:3px solid light-dark(#241a2e,#ffd668);outline-offset:2px}
.mz-elegir{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:.6rem}
.mz-opcion{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.35rem;min-height:92px;padding:.7rem;border-radius:18px;background:light-dark(#fff,#17131f);border:1.5px solid var(--filo);color:var(--letra);font-weight:650}
.mz-opcion:hover{border-color:var(--j);background:var(--caja-2)}
.mz-opcion small{color:var(--letra-2);font-weight:500}
.mz-opcion-dibujo svg{display:block}
.mz-menu{display:flex;flex-direction:column;gap:.35rem}
.mz-menu button{display:flex;align-items:center;gap:.8rem;min-height:52px;padding:.4rem .9rem;border-radius:14px;border:0;background:none;color:var(--letra);font-weight:620;text-align:start}
.mz-menu button:hover{background:var(--caja-2)}
.mz-menu .mz-rojo{color:light-dark(#ad271d,#ff9a8c)}
.mz-hoja-invitar .mz-hoja-cuerpo{text-align:center}
.mz-clave-grande.mz-clave{margin:.2rem 0;padding:1.1rem .4rem 1.1rem .54rem;border-radius:18px;background:var(--caja-2);font-size:clamp(2.1rem,12vw,3.2rem)}
.mz-clave{font-family:var(--display);font-weight:800;letter-spacing:.14em;font-size:clamp(1.7rem,8vw,2.4rem);line-height:1;padding-left:.14em}

.mz-escenario{position:relative;height:var(--mz-alto,640px);border-radius:22px;overflow:hidden;color:var(--letra);background:radial-gradient(80% 55% at 50% 34%,light-dark(rgb(255 252 240/.95),rgb(255 222 160/.13)),transparent 72%),linear-gradient(180deg,var(--sala),var(--sala-2));display:grid;grid-template:"barra barra barra" auto "izquierda arriba derecha" auto "izquierda mesa derecha" minmax(0,1fr) "pie pie pie" auto/auto minmax(0,1fr) auto;padding:0 8px 8px;column-gap:0}
.mz-plena{position:fixed;inset:0;z-index:2147483000}
.mz-plena .mz-escenario{height:100dvh;border-radius:0;padding:env(safe-area-inset-top,0px) max(8px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px))}
.mz-plena .mz-salon{height:100dvh;overflow:auto;padding:14px;background:var(--t-canvas)}
.mz-barra{grid-area:barra;display:flex;align-items:center;gap:.5rem;min-height:60px;padding:6px 2px;position:relative;z-index:5}
.mz-plena .mz-barra{padding-right:122px}
.mz-barra-texto{flex:1;min-width:0;line-height:1.15}
.mz-barra-texto h2{font-family:var(--display);font-weight:800;font-size:1.12rem;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mz-estado{display:block;margin:0;font-size:.84rem;color:var(--letra-2);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mz-estado.mz-me-toca{color:var(--j-tinta);font-weight:750}
.mz-solo-ancho{display:none}
@media (min-width:760px) and (min-height:480px){.mz-solo-ancho{display:grid}}
.mz-lado{display:flex;align-items:center;justify-content:center;gap:.5rem;position:relative;z-index:4}
.mz-lado[data-lado=izquierda]{grid-area:izquierda;flex-direction:column}
.mz-lado[data-lado=derecha]{grid-area:derecha;flex-direction:column}
.mz-lado[data-lado=arriba]{grid-area:arriba;justify-content:space-evenly;margin-bottom:-15px;padding:0 6px}
.mz-partida .mz-escenario,.mz-espera .mz-ronda{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.mz-plena .mz-escena,.mz-plena .mz-tapete{touch-action:none}.mz-plena .mz-barra,.mz-plena .mz-pie,.mz-plena .mz-rivales{touch-action:manipulation}.mz-charla{user-select:text;-webkit-user-select:text}
.mz-tapete{grid-area:mesa;position:relative;min-height:0;min-width:0;border-radius:38px;padding:9px;background:${VETA},linear-gradient(150deg,color-mix(in oklab,var(--madera) 84%,#fff),var(--madera) 34%,var(--madera-2));box-shadow:0 1px 0 rgb(255 255 255/.35) inset,0 -3px 6px rgb(0 0 0/.35) inset,0 26px 30px -18px rgb(0 0 0/.6),0 3px 6px rgb(0 0 0/.25)}
.mz-pano{position:absolute;inset:9px;border-radius:30px;overflow:hidden;background:radial-gradient(75% 60% at 50% 30%,rgb(255 240 196/.34),transparent 70%),radial-gradient(120% 100% at 50% 45%,transparent 52%,rgb(0 0 0/.36)),${PANO},var(--j);box-shadow:0 0 0 2px var(--laton),inset 0 5px 16px rgb(0 0 0/.55),inset 0 0 0 1px rgb(0 0 0/.35)}
.mz[data-tema=tablero] .mz-pano{background:radial-gradient(75% 60% at 50% 26%,rgb(255 244 214/.42),transparent 70%),radial-gradient(120% 100% at 50% 45%,transparent 56%,rgb(0 0 0/.3)),${VETA},color-mix(in oklab,var(--j) 74%,light-dark(#cbb38f,#241d1c))}
.mz-rotulo{position:absolute;left:50%;top:44%;translate:-50% -50%;font:800 min(118cqw/var(--letras),92px)/1 var(--display);letter-spacing:-.03em;white-space:nowrap;color:rgb(0 0 0/.13);text-shadow:0 1px 0 rgb(255 255 255/.09);pointer-events:none;user-select:none}
.mz[data-tema=tablero] .mz-rotulo{display:none}
.mz-pano{container-type:size}
.mz-escena{position:absolute;inset:9px;container-type:size;border-radius:30px;color:#fff8e8;z-index:2;touch-action:manipulation}
.mz-pie{grid-area:pie;display:flex;align-items:flex-end;gap:.5rem;position:relative;z-index:6;padding-top:6px;min-height:74px}
.mz-pie .mz-asiento{margin-top:-20px}
.mz-pie-centro{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;align-self:center}
.mz-herramientas{display:flex;gap:.4rem;align-self:center}
.mz-acciones{display:flex;flex-wrap:wrap;gap:.45rem;justify-content:center}
.mz-acciones:empty{display:none}
.mz-acciones .mz-boton{min-height:46px;padding:.4rem .95rem}
.mz-acciones-sobre{position:absolute;left:0;right:0;bottom:calc(100% + 16px);padding:0 12px;z-index:7;pointer-events:none}
.mz-acciones-sobre>*{pointer-events:auto}

.mz-asiento{--r:54px;position:relative;display:flex;flex-direction:column;align-items:center;width:84px;gap:0;color:var(--letra)}
.mz-cara{position:relative;width:var(--r);height:var(--r);border-radius:50%;display:grid;place-items:center;font:800 1.08rem/1 var(--t-font);color:#fff;background:radial-gradient(circle at 34% 26%,color-mix(in oklab,var(--a) 70%,#fff),var(--a) 52%,color-mix(in oklab,var(--a) 66%,#120a18));box-shadow:0 0 0 3px var(--caja),0 7px 12px -3px rgb(0 0 0/.5);transition:filter .3s}
.mz-cara>span:first-child{border-radius:inherit}
.mz-cara .t-face{position:absolute;inset:0;border-width:3px}.mz-asiento .t-face{border-radius:inherit}
.mz-aro{position:absolute;inset:-7px;opacity:0;transition:opacity .25s;pointer-events:none}
.mz-aro i{position:absolute;left:0;top:0;width:calc(var(--r) + 14px);height:calc(var(--r) + 14px)}
.mz-aro svg{display:block;width:100%;height:100%;overflow:visible;fill:none;stroke-width:5;stroke-linecap:round;stroke:rgb(255 255 255/.4)}
.mz-aro-tiempo svg{stroke:#ffcf4a;transition:stroke .3s}
.mz-aro-tiempo span{position:absolute;inset:0 0 0 50%;overflow:hidden}.mz-aro-tiempo span+span{inset:0 50% 0 0}.mz-aro-tiempo span:first-child i{left:-100%}
.mz-asiento.mz-turno .mz-aro{opacity:1}
.mz-asiento.mz-turno .mz-cara::before{content:"";position:absolute;inset:-20px;border-radius:50%;z-index:-1;background:radial-gradient(closest-side,rgb(255 207 74/.75),transparent)}
.mz-asiento.mz-apura .mz-aro-tiempo svg{stroke:#ff6a4d}
.mz-segundos{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;background:rgb(20 8 14/.68);font-size:1.25rem;font-variant-numeric:tabular-nums}
.mz-segundos[hidden]{display:none}
.mz-chapa{margin-top:-9px;max-width:100%;padding:.16rem .6rem;border-radius:99px;background:var(--caja);border:1px solid var(--filo);font-size:.78rem;font-weight:700;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;position:relative;z-index:2;box-shadow:0 2px 5px -1px rgb(0 0 0/.3)}
.mz-turno .mz-chapa{background:#ffd668;color:#2b1a05;border-color:#b77c14}
.mz-lado:has(.mz-marcas:not(:empty)){margin-bottom:4px!important}
.mz-marcas{display:flex;gap:.25rem;margin-top:3px;font-size:.74rem;font-weight:750;font-variant-numeric:tabular-nums;min-height:0}
.mz-marcas:empty{display:none}
.mz-marcas span{display:inline-flex;align-items:center;gap:.25rem;padding:.08rem .45rem;border-radius:99px;background:rgb(20 12 26/.8);color:#fff}
.mz-marcas span::before{content:"";width:8px;height:11px;border-radius:2px;background:#fff5dc;box-shadow:2px -1px 0 -.5px #c9b48c;display:none}
.mz-marcas .mz-cartas::before{display:block}
.mz-insignia{position:absolute;right:-7px;top:-5px;width:23px;height:23px;border-radius:50%;display:grid;place-items:center;background:var(--caja);color:var(--letra);box-shadow:0 1px 4px rgb(0 0 0/.4);z-index:3}
.mz-insignia.mz-bando{left:-7px;right:auto;font:800 .74rem/1 var(--t-font)}
.mz-silla .mz-insignia.mz-bando{top:auto;bottom:12px;left:-17px}
.mz-insignia[data-bando="1"]{border-radius:7px;rotate:45deg}.mz-insignia[data-bando="1"]>*{rotate:-45deg}
.mz-insignia[data-bando="2"]{border-radius:5px}
.mz-partida[data-muchos] .mz-escenario{overflow:clip}.mz-partida[data-muchos] .mz-rivales .mz-bando{width:17px;height:17px;left:-3px;top:-6px;font-size:.6rem}
.mz-espera [data-llenisima]{& .mz-insignia,& .mz-quitar i,& .mz-sello{width:20px;height:20px}}.mz-espera [data-llenisima] .mz-silla .mz-bando{left:-9px;bottom:14px;font-size:.66rem}
.mz-asiento[data-bando=suyo] .mz-cara{border-radius:30%}.mz-asiento[data-bando=suyo] .mz-segundos{border-radius:30%}
.mz-parejas li[data-bando=mio] b::before{content:"";display:inline-block;width:.62em;height:.62em;border-radius:50%;margin-right:.32em;background:currentColor}
.mz-parejas li[data-bando=suyo] b::before{content:"";display:inline-block;width:.54em;height:.54em;rotate:45deg;margin-right:.36em;background:currentColor}
.mz-parejas{display:grid;grid-template-columns:1fr 1fr;gap:.4rem;list-style:none;margin:0;padding:0}
.mz-parejas li{padding:.45rem .7rem;border-radius:14px;background:var(--caja-2);font-size:.84rem;line-height:1.3;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mz-parejas li[data-bando=mio]{box-shadow:inset 0 0 0 2px var(--j-tinta)}
.mz-parejas b{display:block;font-size:.76rem;color:var(--letra-2)}
.mz-parejas-nota{margin:-.3rem 0 0;font-size:.8rem;color:var(--letra-2)}
.mz-ausente .mz-cara{filter:grayscale(.9) brightness(.8)}
.mz-ausente .mz-insignia.mz-red{background:#c0362c;color:#fff}
.mz-fuera{opacity:.5}
.mz-globo{position:absolute;z-index:20;left:50%;bottom:calc(100% + 8px);translate:-50% 0;width:max-content;max-width:190px;padding:.45rem .75rem;border-radius:16px;background:#fffaf0;color:#241a2e;font-weight:700;font-size:.92rem;line-height:1.25;overflow-wrap:anywhere;box-shadow:0 10px 20px -6px rgb(0 0 0/.55);pointer-events:none}
.mz-globo::after{content:"";position:absolute;left:calc(50% - 7px);bottom:-6px;width:14px;height:14px;rotate:45deg;background:inherit;border-radius:3px}
.mz-lado .mz-globo{bottom:auto;top:calc(100% + 8px)}
.mz-lado .mz-globo::after{bottom:auto;top:-6px}
.mz-lado[data-lado=izquierda] .mz-globo{left:0;translate:0 0}.mz-lado[data-lado=izquierda] .mz-globo::after{left:30px}
.mz-lado[data-lado=derecha] .mz-globo{left:auto;right:0;translate:0 0}.mz-lado[data-lado=derecha] .mz-globo::after{left:auto;right:30px}
.mz-pie .mz-globo{left:0;translate:0 0}.mz-pie .mz-globo::after{left:34px}
.mz-reaccion{position:absolute;z-index:22;left:50%;top:0;margin-left:-22px;font-size:42px;line-height:1;pointer-events:none;filter:drop-shadow(0 4px 6px rgb(0 0 0/.35))}
.mz-cinta{position:absolute;z-index:12;left:50%;top:50%;translate:-50% -50%;padding:.65rem 2.3rem;font:800 clamp(1.4rem,6.5vw,2.2rem)/1.1 var(--display);letter-spacing:-.02em;color:#2b1a05;background:linear-gradient(180deg,#ffe48f,#f3b233);box-shadow:0 0 0 2px #7d4f0b,0 18px 34px -8px rgb(0 0 0/.65);clip-path:polygon(0 0,100% 0,calc(100% - 16px) 50%,100% 100%,0 100%,16px 50%);white-space:nowrap;pointer-events:none}
.mz-reacciones{position:absolute;right:0;bottom:calc(100% + 12px);z-index:30;display:grid;grid-template-columns:repeat(4,50px);gap:4px;padding:8px;border-radius:24px;background:var(--caja);box-shadow:0 18px 40px -10px rgb(0 0 0/.6),0 0 0 1px var(--filo)}
.mz-reacciones[hidden]{display:none}
.mz-reacciones button{width:50px;height:50px;padding:0;border:0;border-radius:50%;background:none;font-size:29px;line-height:1;transition:scale .18s cubic-bezier(.3,1.7,.5,1)}
.mz-reacciones button:hover{background:var(--caja-2);scale:1.16}
.mz-sinleer{position:absolute;right:-4px;top:-4px;min-width:21px;height:21px;padding:0 5px;border-radius:99px;display:grid;place-items:center;background:#d5362b;color:#fff;font:750 .74rem/1 var(--t-font)}
.mz-sinleer[hidden]{display:none}
.mz-charla{position:absolute;z-index:25;right:10px;bottom:max(84px,calc(var(--mz-teclado,0px) + 8px));max-height:calc(100% - var(--mz-teclado,0px) - 76px);width:min(340px,calc(100% - 20px));height:min(400px,58%);display:flex;flex-direction:column;border-radius:24px;background:var(--caja);color:var(--letra);box-shadow:0 26px 60px -12px rgb(0 0 0/.65),0 0 0 1px var(--filo);overflow:hidden}
.mz-charla[hidden]{display:none}
.mz-charla header{display:flex;align-items:center;padding:.4rem .4rem .4rem 1rem}
.mz-charla header h3{flex:1;font-size:1rem}
.mz-charla ol{flex:1;margin:0;padding:.3rem .9rem;list-style:none;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:.45rem}
.mz-charla li{max-width:86%;align-self:flex-start;padding:.45rem .75rem;border-radius:5px 16px 16px 16px;background:var(--caja-2);overflow-wrap:anywhere;line-height:1.35}
.mz-charla li strong{display:block;font-size:.76rem;color:color-mix(in oklab,var(--a) 70%,var(--letra))}.mz-charla .t-face{display:inline-block;width:24px;height:24px;margin-right:.4rem;vertical-align:middle}
.mz-charla li.mz-mio{align-self:flex-end;border-radius:16px 5px 16px 16px;background:var(--j);color:#fff}
.mz-charla li.mz-nota{align-self:center;background:none;color:var(--letra-2);font-size:.86rem;padding:0;text-align:center}
.mz-charla-envio{display:flex;gap:.4rem;padding:.6rem}
.mz-corte{position:absolute;z-index:40;left:50%;top:66px;translate:-50% 0;display:flex;align-items:center;gap:.5rem;padding:.55rem 1rem;border-radius:99px;background:#3a1512;color:#ffe2dc;font-weight:650;box-shadow:0 12px 24px -8px rgb(0 0 0/.6);white-space:nowrap}
.mz-corte[hidden]{display:none}

.mz-espera .mz-escenario{--techo:44px;--ronda:316px;overflow:hidden auto;overscroll-behavior:auto;grid-template:"barra" auto "ronda" minmax(auto,1fr) "panel" auto/minmax(0,1fr)}
@media (max-width:559px){.mz-espera .mz-escenario{height:auto;min-height:var(--mz-alto,640px)}.mz-espera:not(.mz-plena) .mz-escenario[data-llenisima]{--ronda:404px}}
.mz-espera .mz-escenario[data-sillas=muchas]{--ronda:348px}
.mz-plena.mz-espera .mz-escenario{height:100dvh;min-height:0;max-height:none;overscroll-behavior:contain}
.mz-ronda{grid-area:ronda;position:relative;min-height:var(--ronda);container-type:size;display:grid;place-items:center}
.mz-ronda>*{--rx:min(50cqw - 48px,278px);--ry:min(50cqh - 52px,192px);--cy:50cqh;--baja:6px}
.mz-redonda{position:absolute;left:50%;top:var(--cy);translate:-50% -50%;width:calc(var(--rx)*2 - 16px);height:calc(var(--ry)*2 - 24px);border-radius:46%;padding:11px;background:${VETA},linear-gradient(150deg,color-mix(in oklab,var(--madera) 84%,#fff),var(--madera) 34%,var(--madera-2));box-shadow:0 1px 0 rgb(255 255 255/.35) inset,0 34px 40px -20px rgb(0 0 0/.6),0 4px 8px rgb(0 0 0/.25)}
.mz-redonda .mz-pano{inset:11px;border-radius:46%}
.mz-centro{position:absolute;left:50%;top:var(--cy);translate:-50% -50%;z-index:2;display:flex;flex-direction:column;align-items:center;gap:.5rem;color:#fff8e8;text-align:center}
.mz-centro .mz-tarjeta{padding:.55rem .8rem .6rem}.mz-centro .mz-clave{font-size:clamp(1.45rem,9cqw,2.2rem);letter-spacing:.08em;padding-left:.08em}
.mz-centro>small{font-weight:650;color:rgb(255 248 232/.92);text-shadow:0 1px 2px rgb(0 0 0/.5)}
.mz-tarjeta{display:flex;flex-direction:column;align-items:center;gap:.35rem;padding:.7rem 1rem .75rem;border-radius:16px;background:#fdf6e4;color:#241a2e;box-shadow:0 0 0 1px #cbbb98,0 14px 20px -8px rgb(0 0 0/.6);rotate:-2deg}
.mz-tarjeta small{color:#6a4f3c!important;text-shadow:none!important}
.mz-botonera{display:flex;gap:.4rem;margin-top:.35rem}
.mz-silla{position:absolute;left:calc(50% + var(--x)*var(--rx));top:calc(var(--cy) + var(--y)*var(--ry) + var(--baja));translate:-50% -50%;background:none;border:0;padding:0;min-height:0;color:var(--letra)}
.mz-silla:hover{background:none}
.mz-libre .mz-cara{background:var(--caja);color:var(--letra-2);box-shadow:0 0 0 2.5px var(--caja),0 0 0 4.5px var(--filo),0 7px 12px -3px rgb(0 0 0/.4)}
@media (prefers-reduced-motion:no-preference){.mz-libre .mz-cara{animation:mz-llama 2.4s ease-in-out 6}.mz-asiento.mz-turno .mz-cara::before{animation:mz-llama 1.6s ease-in-out infinite}}
@keyframes mz-llama{50%{scale:1.09;opacity:.72}}
.mz-sello{position:absolute;right:-10px;bottom:11px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#2e9d5b;color:#fff;box-shadow:0 0 0 2.5px var(--caja);z-index:3}
.mz-quitar{position:absolute;left:-14px;top:-14px;width:44px;height:44px;min-height:44px;padding:0;border:0;background:none!important;display:grid;place-items:center;z-index:4}
.mz-quitar i{width:25px;height:25px;border-radius:50%;display:grid;place-items:center;background:var(--caja);color:light-dark(#ad271d,#ff9a8c);box-shadow:0 1px 4px rgb(0 0 0/.4)}
.mz-coger{position:absolute;inset:-4px -4px 0;min-height:44px;padding:0;border:0!important;border-radius:22px;background:none!important;box-shadow:none;z-index:3;touch-action:manipulation}
.mz-coger:focus-visible,.mz-silla:focus-visible{outline:3px solid var(--j-tinta);outline-offset:3px;border-radius:22px}
.mz-silla .mz-cara{transition:scale .2s,box-shadow .2s}
.mz-elegida{z-index:4}
.mz-elegida .mz-cara{scale:1.12;box-shadow:0 0 0 3px var(--caja),0 0 0 7px #ffc93c,0 16px 18px -4px rgb(0 0 0/.55)}
.mz-destino .mz-cara::after{content:"";position:absolute;inset:-9px;border-radius:50%;border:3px dashed var(--j-tinta);box-shadow:0 0 0 2px var(--caja),inset 0 0 0 2px var(--caja)}.mz-destino .mz-asiento[data-bando=suyo] .mz-cara::after{border-radius:34%}
.mz-ver-mirones{position:absolute;right:4px;top:2px;z-index:5}
.mz-cuenta{position:absolute;right:-4px;top:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:99px;display:grid;place-items:center;background:var(--j-tinta);color:var(--caja);font:750 .72rem/1 var(--t-font)}
.mz-mirones{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.35rem}
.mz-mirones li{display:flex;align-items:center;gap:.7rem;min-height:56px}
.mz-mirones .mz-cara{--r:42px;flex:none}
.mz-mirones .mz-boton{min-height:44px;flex:none}
.mz-mirones-nombre{flex:1;min-width:0;display:flex;flex-direction:column}
.mz-mirones-nombre strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mz-mirones-nombre small{color:var(--letra-2)}
.mz-mirones-nadie{outline:0;color:var(--letra-2)}
.mz-nocuenta{margin:-.2rem 0;font-size:.75rem}
.mz-porcontar{display:flex;align-items:center;gap:.5rem;margin:0;padding:.6rem .85rem;border-radius:14px;background:var(--caja-2);font-size:.88rem}
.mz-mando{grid-area:panel;justify-self:center;width:min(100%,560px);display:flex;flex-direction:column;gap:.7rem;padding:.9rem;margin-top:.3rem;border-radius:24px;background:var(--caja);box-shadow:0 -10px 30px -16px rgb(0 0 0/.5),0 0 0 1px var(--filo);position:relative;z-index:6}
.mz-condiciones{display:flex;gap:.6rem;align-items:center}.mz-condiciones .mz-datos{flex:1;display:flex;flex-wrap:wrap;gap:.35rem}
.mz-condiciones .mz-boton{min-height:44px;margin-left:auto;padding:.2rem .85rem;font-size:.88rem}
.mz-mando-filas{display:flex;gap:.5rem}
.mz-mando-filas>.mz-boton{flex:1}

.mz-final{position:absolute;inset:0;z-index:50;container-type:size;display:grid;place-items:center;padding:16px;grid-template-rows:minmax(0,1fr);background:radial-gradient(90% 70% at 50% 40%,rgb(38 22 48/.95),rgb(14 7 20/.98));color:#fff8e8}
.mz-final-caja{width:min(100%,440px);max-height:100%;display:flex;flex-direction:column;align-items:center;gap:clamp(.5rem,1.8cqh,1rem);text-align:center;margin:auto}
.mz-final-caja>*{flex:none}
.mz-trofeo{width:clamp(72px,17cqh,128px);height:clamp(72px,17cqh,128px);filter:drop-shadow(0 14px 18px rgb(0 0 0/.5))}
.mz-final h2{font:800 clamp(1.8rem,min(10vw,6.4cqh),3.4rem)/.98 var(--display);letter-spacing:-.035em;text-shadow:0 3px 0 rgb(0 0 0/.35)}
.mz-final h2:focus{outline:0}
.mz-gana h2{color:#ffd96b}
.mz-final-motivo{margin:0;color:rgb(255 248 232/.86)}
.mz-final-caja>.mz-marcador{flex:0 1 auto;min-height:92px;overflow:auto;overscroll-behavior:contain}
.mz-marcador{width:100%;list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.35rem}
.mz-marcador li{display:grid;grid-template-columns:40px 1fr auto;gap:.7rem;align-items:center;padding:.3rem .9rem .3rem .4rem;border-radius:17px;background:#41304c;flex:none;text-align:start}
.mz-marcador li.mz-campeon{background:linear-gradient(90deg,#ffdf85,#f1ae2c);color:#2b1a05}
.mz-marcador .mz-cara{--r:36px;font-size:.86rem;box-shadow:none}
.mz-marcador b{font:800 1.3rem/1 var(--display);font-variant-numeric:tabular-nums}
.mz-marcador span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
.mz-final-botones{display:flex;flex-direction:column;gap:.55rem;width:100%}.mz-final-botones p:empty{display:none}
.mz-final .mz-boton:not(.mz-oro){background:rgb(255 248 232/.13);color:#fff8e8;border-color:rgb(255 248 232/.25);box-shadow:none}
.mz-final .mz-boton:not(.mz-oro):hover{background:rgb(255 248 232/.22)}

@container (max-width:479px) or (max-height:339px){
.mz-ronda>*{--libre:calc(100cqh - var(--techo) - 58px);--rx:min(50cqw - 44px,278px);--ry:min((var(--libre) - 76px)/2,192px);--cy:calc(var(--techo) + var(--libre)/2);--baja:0px}
[data-sillas=muchas] .mz-ronda>*{--rx:min(50cqw - 36px,278px);--ry:min((var(--libre) - 64px)/2,192px)}
[data-sillas=muchas] .mz-silla .mz-asiento{--r:44px;width:min(64px,24cqw)}[data-sillas=muchas] .mz-silla .mz-cara{font-size:.92rem}[data-sillas=muchas] .mz-silla .mz-chapa{font-size:.7rem;padding:.12rem .4rem}
.mz-centro{top:auto;bottom:3px;translate:-50% 0;flex-direction:row;gap:.45rem}
.mz-centro .mz-tarjeta{padding:.3rem .7rem .35rem;gap:.1rem;border-radius:14px;rotate:0deg}.mz-centro .mz-tarjeta small{font-size:.7rem;line-height:1.1;white-space:nowrap}.mz-centro .mz-clave{font-size:clamp(1.1rem,7.4cqw,1.4rem);line-height:1.1;letter-spacing:.05em;padding:0}
.mz-centro .mz-botonera{margin:0}.mz-centro .mz-botonera .mz-redondo{background:var(--caja);color:var(--letra);border-color:var(--filo)}
.mz-centro>small{color:var(--letra);text-shadow:none}
}
@media (max-width:560px){
.mz-condiciones .mz-boton{width:46px;padding:0;gap:0;font-size:0}
.mz-cartel h1{font-size:clamp(1.7rem,8vw,2.1rem)}
.mz-cartel p{max-width:none;font-size:.9rem;text-wrap:pretty}
.mz-cartel-texto{display:flow-root}
.mz-codigo-entrada input::placeholder{font-size:.84rem}
.mz-cartel-texto::before{content:"";float:right;width:148px;height:116px;margin:-.35rem -.8rem 0 .4rem}
.mz-adorno{width:148px;height:116px;right:.6rem;top:14px}
.mz-adorno .naipe{--naipe:54px;right:47px;top:12px}
.mz-adorno>img{width:150px;top:-4px;right:-2px}
}
@media (min-width:561px) and (max-width:759px){.mz-adorno .naipe{--naipe:72px;right:60px}.mz-adorno>img{width:186px;right:8px}}
@media (min-width:561px) and (max-width:959px){.mz-cartel:has(.mz-mi-cara) .mz-adorno{top:3px;scale:.62;transform-origin:100% 0}}
@media (max-width:335px){
.mz-cartel h1{font-size:1.5rem}
.mz-codigo-entrada{flex-basis:188px;gap:0}
.mz-codigo-entrada input{padding:0 .3rem 0 .5rem}
.mz-codigo-entrada .mz-boton{padding:.3rem .6rem}
.mz-cartel-texto::before{width:116px;height:92px}
.mz-adorno{width:116px;height:92px}
.mz-adorno .naipe{--naipe:42px;right:37px;top:10px}
.mz-adorno>img{width:118px}
.mz-ficha{grid-template-columns:46px 1fr auto;gap:.1rem .5rem}
.mz-ficha>img{width:46px}
.mz-ficha .mz-boton{padding:.3rem .65rem;font-size:.88rem}
.mz-puestos i+i{margin-left:-11px}
}
@media (max-width:380px){.mz-partida.mz-partida[data-asientos="6"] .mz-rivales .mz-asiento{--r:42px;width:62px}}
@media (max-width:759px){
.mz-partida .mz-lado{flex-direction:row}
.mz-partida .mz-escenario{grid-template:"barra barra barra" auto "izquierda arriba derecha" auto "mesa mesa mesa" minmax(0,1fr) "pie pie pie" auto/auto minmax(0,1fr) auto}
.mz-partida .mz-lado{margin-bottom:-15px;padding:0}
.mz-partida .mz-asiento{width:76px}
.mz.mz-partida .mz-escenario{padding-left:4px;padding-right:4px}.mz-partida .mz-pie{padding-left:4px;padding-right:4px}
.mz-partida .mz-tapete{border-radius:28px;padding:5px}.mz-partida .mz-pano,.mz-partida .mz-escena{inset:5px;border-radius:23px}
.mz-partida[data-asientos="7"] .mz-rivales .mz-asiento{--r:40px;width:56px}.mz-partida[data-asientos="8"] .mz-rivales .mz-asiento{--r:36px;width:48px}.mz-partida[data-asientos="9"] .mz-rivales .mz-asiento{--r:32px}.mz-partida[data-asientos="10"] .mz-rivales .mz-asiento{--r:29px}
.mz-partida[data-varios] .mz-rivales .mz-marcas{gap:2px}.mz-partida[data-varios] .mz-lado{gap:0;padding:0}.mz-partida[data-varios] .mz-rivales .mz-chapa{padding:.16rem .4rem;font-size:.72rem}.mz-partida[data-varios] .mz-rivales .mz-marcas span{padding:.08rem .28rem;gap:.15rem}
.mz-partida[data-muchos] .mz-rivales .mz-chapa{padding:.12rem .3rem;font-size:.66rem;margin-top:-7px}
.mz-partida[data-muchos] .mz-rivales .mz-cara{font-size:.8rem}
.mz-partida[data-muchos] .mz-rivales .mz-marcas{flex-wrap:wrap;justify-content:center;gap:2px;font-size:.66rem}
.mz-partida[data-muchos] .mz-rivales .mz-marcas span{padding:.05rem .26rem;gap:.14rem}
.mz-partida[data-asientos="5"] .mz-asiento,.mz-partida[data-asientos="6"] .mz-asiento{--r:46px;width:66px}
}
@media (min-width:760px){
.mz-lado[data-lado=izquierda]{flex-direction:column-reverse;gap:1.4rem}.mz-lado[data-lado=derecha]{gap:1.4rem}
.mz-lado[data-lado=izquierda]{margin-right:-22px}.mz-lado[data-lado=derecha]{margin-left:-22px}
.mz-partida .mz-asiento{--r:64px;width:104px}
.mz-partida .mz-escenario{padding-left:14px;padding-right:14px}
.mz-tapete{border-radius:56px;padding:13px}.mz-pano,.mz-escena{inset:13px;border-radius:44px}
.mz[data-tema=baraja] .mz-tapete{border-radius:min(26vh,180px)}.mz[data-tema=baraja] .mz-tapete .mz-pano{border-radius:min(24.5vh,168px)}
}
@media (max-height:480px) and (min-width:560px){
.mz.mz-partida .mz-escenario{grid-template:"izquierda mesa derecha" minmax(0,1fr)/90px minmax(0,1fr) 96px;padding-top:max(6px,env(safe-area-inset-top,0px))}
.mz-partida .mz-barra{grid-area:izquierda;align-self:start;min-height:0;padding:2px!important;z-index:8}
.mz-partida .mz-barra-texto{display:none}
.mz-partida .mz-invita span{display:none}
.mz-escenario .mz-personaje-sala{grid-area:barra;align-self:center;margin:0 139px 0 0;width:44px;padding:0}.mz-plena .mz-escenario .mz-personaje-sala{margin-right:205px}.mz-personaje-sala~.mz-ayuda span,.mz-personaje-sala>span+span{display:none}
.mz-partida .mz-rivales{grid-area:izquierda}
.mz-partida .mz-lado{margin:0;padding:0}
.mz-partida .mz-asiento{--r:46px;width:84px}
.mz-partida .mz-pie{grid-area:derecha;flex-direction:column;align-items:center;justify-content:flex-end;min-height:0;padding:58px 0 0}
.mz-partida .mz-pie .mz-asiento{margin:0;order:2}
.mz-partida .mz-pie-centro{order:3;flex:none}
.mz-partida .mz-herramientas{order:4}
.mz.mz-partida .mz-tapete{border-radius:36px;padding:7px}.mz-partida .mz-rotulo{font-size:min(100cqw/var(--letras),17cqh);top:34%}.mz-partida .mz-pano,.mz-partida .mz-escena{inset:7px;border-radius:28px!important}
.mz-reacciones{right:calc(100% + 10px);bottom:0}
.mz-charla{bottom:10px;right:104px;height:calc(100% - 20px)}
.mz-espera .mz-ayuda{grid-area:barra;justify-self:end;align-self:center;margin:0 56px 0 0;z-index:7}.mz-plena.mz-espera .mz-ayuda{margin-right:122px}
.mz-condiciones .mz-boton{width:46px;padding:0;gap:0;font-size:0}
.mz-ronda .mz-ver-mirones{top:-54px;right:0;z-index:6}
.mz-espera .mz-escenario{height:auto;min-height:var(--mz-alto,340px);max-height:440px}.mz-espera .mz-escenario[data-sillas]{--techo:0px;--ronda:284px}.mz-espera .mz-escenario[data-sillas=muchas]{--ronda:292px}
.mz-espera .mz-escenario{grid-template:"barra barra" auto "ronda panel" minmax(auto,1fr)/minmax(0,1.35fr) minmax(280px,1fr);gap:0 10px}
.mz-mando{align-self:center}
.mz-tarjeta{padding:.4rem .9rem .5rem;gap:.15rem}
.mz-final{padding:10px 124px 10px 40px}
.mz-final-caja>.mz-marcador{min-height:0}
.mz-final-caja{width:min(100%,700px);display:grid;grid-template:auto minmax(0,1fr) auto/auto 1fr;align-items:center;text-align:start;gap:.7rem 1.2rem}
.mz-final-caja .mz-trofeo{width:84px;height:84px}
.mz-final h2{font-size:2.1rem}
.mz-marcador{grid-column:1/-1;align-self:stretch;align-content:start;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}
.mz-marcador li{padding:.3rem .8rem .3rem .4rem}
.mz-final-botones{flex-flow:row wrap;grid-column:1/-1}
.mz-final-botones p{flex:1 0 100%;order:1}.mz-final-botones .mz-dos{flex:2 1 auto;flex-wrap:nowrap}
.mz-final-botones .mz-boton{flex:1;white-space:nowrap}
}
.mz-rivales{display:contents}
@media (max-width:759px) and (min-height:481px),(max-width:559px){
.mz-partida[data-muchos] .mz-rivales{grid-row:2;grid-column:1/-1;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);align-items:start;margin-bottom:-15px;min-width:0;z-index:4}
.mz-partida[data-muchos] .mz-rivales:has(.mz-marcas:not(:empty)){margin-bottom:4px}
.mz-partida[data-muchos] .mz-rivales .mz-lado{display:contents}
.mz-partida[data-muchos] .mz-rivales .mz-asiento{width:auto;min-width:0}
}
@media (max-height:480px) and (min-width:560px){
.mz-partida .mz-rivales{display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;padding-top:50px;min-height:0;z-index:4}
.mz-partida .mz-rivales .mz-lado{display:contents}
.mz-partida .mz-pie .mz-globo{left:auto;right:calc(100% + 8px);bottom:auto;top:2px}
.mz-partida .mz-pie .mz-globo::after{left:auto;right:-6px;bottom:auto;top:16px}
.mz-partida .mz-rivales .mz-globo{left:calc(100% + 6px);top:4px;right:auto;translate:0 0}
.mz-partida .mz-rivales .mz-globo::after{left:-6px;top:14px}
.mz-partida[data-varios] .mz-rivales{padding-top:46px;align-items:stretch}
.mz-partida[data-varios] .mz-rivales .mz-asiento{--r:32px;width:auto;display:grid;grid-template-columns:32px minmax(0,1fr);column-gap:7px;align-items:center;padding-left:3px}
.mz-partida[data-varios] .mz-rivales .mz-cara{grid-row:1/3;font-size:.76rem}
.mz-partida[data-varios] .mz-rivales .mz-chapa{margin:0;font-size:.66rem;padding:.05rem .35rem;justify-self:start}
.mz-partida[data-varios] .mz-rivales .mz-marcas{margin:0;gap:2px;font-size:.62rem}
.mz-partida[data-varios] .mz-rivales .mz-marcas span{padding:.02rem .24rem;gap:.12rem}
.mz-partida[data-varios] .mz-escenario{grid-template-columns:106px minmax(0,1fr) 96px}
}
`;
})();
