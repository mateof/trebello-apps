const PasatiemposEstilos = `
:root{--j:#3b6fd4;--display:'Avenir Next Condensed','Roboto Condensed','HelveticaNeue-CondensedBold','sans-serif-condensed','Arial Narrow',sans-serif}
.pt{--papel:light-dark(#f4f7fc,#131829);--raya:light-dark(rgb(74 128 206/.15),rgb(140 172 255/.075));--tinta:light-dark(#1b2340,#eef1fb);--tinta-2:light-dark(#56607d,#aab4d1);--hoja:light-dark(#ffffff,#1e2540);--hoja-2:light-dark(#e9eef8,#2a3354);--filo:light-dark(rgb(27 35 64/.16),rgb(255 255 255/.14));--marca:#ffd93b;--sombra:light-dark(rgb(27 35 64/.2),rgb(0 0 0/.5));--bien:light-dark(#157347,#5fd598);--mal:light-dark(#c9302c,#ff8f86);position:relative;isolation:isolate;color:var(--tinta);font-family:var(--t-font)}
.pt,.pt [style*='--j:']{--j-honda:color-mix(in oklab,var(--j) 66%,#0b1026);--j-clara:light-dark(color-mix(in oklab,var(--j) 17%,#fff),color-mix(in oklab,var(--j) 34%,#161c31));--j-tinta:light-dark(color-mix(in oklab,var(--j) 74%,#0b1026),color-mix(in oklab,var(--j) 50%,#fff))}
.pt [hidden]{display:none!important}
.pt h1,.pt h2,.pt h3{margin:0;text-wrap:balance}
.pt p{margin:0}
.pt button,.pt select{font-family:inherit}
.pt :focus-visible{outline:3px solid light-dark(#1b2340,#ffd93b);outline-offset:2px;box-shadow:none}
.pt [tabindex='-1']:focus-visible{outline:none}
.mz-voz{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.mz-ico{flex:none;display:block}

.mz-boton{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:46px;padding:.5rem 1rem;border-radius:13px;border:1.5px solid var(--filo);background:var(--hoja);color:var(--tinta);font-weight:650;font-size:.98rem;line-height:1.15;cursor:pointer;transition:transform .15s,background-color .15s,filter .15s}
.mz-boton.mz-boton:hover{background:var(--hoja-2)}
.mz-boton:active{transform:translateY(2px)}
.mz-boton.mz-primario,.mz-boton.mz-primario:hover{background:var(--j);border-color:transparent;color:#fff;box-shadow:0 3px 0 var(--j-honda);text-shadow:0 1px 1px rgb(0 0 0/.25)}
.mz-boton.mz-primario:hover{filter:brightness(1.07)}
.mz-boton.mz-primario:active{box-shadow:0 1px 0 var(--j-honda)}
.mz-boton.mz-peligro,.mz-boton.mz-peligro:hover{background:#c9302c;border-color:transparent;color:#fff;box-shadow:0 3px 0 #7c1a17}
.mz-grande{min-height:54px;font-size:1.06rem;border-radius:15px;width:100%}
.mz-redondo{display:grid;place-items:center;flex:none;width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;border:1.5px solid var(--filo);background:var(--hoja);color:var(--tinta)}
.mz-redondo.mz-redondo:hover{background:var(--hoja-2)}

.pt-salon{display:flex;flex-direction:column;gap:1rem;max-width:1080px;margin:0 auto;padding:2px 2px 1.2rem}
.pt-cabecera{position:relative;overflow:hidden;display:flex;align-items:flex-end;gap:.8rem;min-height:140px;padding:2.4rem 1rem .9rem 1.1rem;border-radius:20px;border:1.5px solid var(--filo);background:linear-gradient(var(--raya) 1px,transparent 1px) 0 10px/20px 20px,linear-gradient(90deg,var(--raya) 1px,transparent 1px) 10px 0/20px 20px,var(--hoja);box-shadow:0 12px 24px -20px var(--sombra)}
.pt-anillas{position:absolute;inset:0 14px auto;height:25px;background:radial-gradient(circle at 50% 16px,light-dark(#cfd9ea,#0c1020) 0 5px,transparent 5.6px) 0 0/28px 25px,linear-gradient(90deg,transparent 12px,light-dark(#8b97b3,#66718f) 12px 15.5px,transparent 15.5px) 0 0/28px 16px repeat-x}
.pt-rotulo{flex:1;min-width:0;position:relative;z-index:1}
.pt-rotulo h1{font:800 clamp(2.15rem,10.5vw,3.7rem)/.95 var(--display);letter-spacing:-.02em}
.pt-rotulo p{margin-top:.4rem;font-size:.95rem;line-height:1.3;color:var(--tinta-2);max-width:27ch}
.pt-lapiz{position:absolute;right:12px;top:20px;width:clamp(92px,27vw,170px)}
.pt-cabecera-pie{display:flex;align-items:center;gap:.5rem;z-index:1}
.pt-chip{display:inline-flex;align-items:center;gap:.25rem;min-height:30px;padding:0 .7rem 0 .5rem;border-radius:99px;background:#ff7a2f;color:#2b1000;font-weight:800;font-variant-numeric:tabular-nums}
.pt-chip-ancha{align-self:center;min-height:36px;padding:0 1rem 0 .8rem;font-weight:700}
.pt-tiras{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:2px solid var(--filo)}
.pt-tira.pt-tira{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.2rem;min-height:58px;padding:.35rem .1rem .5rem;border:0;border-radius:12px 12px 0 0;background:none;color:var(--tinta-2);font-weight:650;font-size:.79rem;line-height:1.1}
.pt-tira.pt-tira:hover{background:var(--hoja-2)}
.pt-tira[aria-selected=true]{color:var(--tinta)}
.pt-tira[aria-selected=true] svg{color:var(--j-tinta)}
.pt-tira[aria-selected=true]::after{content:"";position:absolute;inset:auto 14% -3px;height:4px;border-radius:4px;background:var(--j-tinta)}
@media (min-width:620px){.pt-tira.pt-tira{flex-direction:row;gap:.5rem;font-size:.98rem;min-height:50px}}
.pt-panel{display:flex;flex-direction:column;gap:1rem;outline:none}
.pt-panel h2{font-size:1.04rem;font-weight:750}
.pt-panel>section>h2{margin-bottom:.6rem}
.pt-nada{display:flex;flex-direction:column;align-items:center;gap:.8rem;padding:1.6rem 1rem;text-align:center;color:var(--tinta-2);border:1.5px dashed var(--filo);border-radius:16px}
.pt-nota{font-size:.84rem;line-height:1.4;color:var(--tinta-2)}
.pt-nota:empty{display:none}
.pt-aviso{display:flex;align-items:center;gap:.6rem;padding:.7rem .9rem;border-radius:14px;background:light-dark(#fff3c9,#3b3413);color:light-dark(#4a3a00,#ffe88f);font-size:.9rem;line-height:1.35}

.pt-siguen{display:flex;gap:.7rem;list-style:none;margin:0 -2px;padding:3px 2px 6px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none}
.pt-siguen li{flex:0 0 min(84%,300px);scroll-snap-align:start}
.pt-siguen li:only-child{flex-basis:100%}
.pt-sigue.pt-sigue{display:flex;align-items:center;gap:.8rem;width:100%;padding:.5rem .9rem .5rem .5rem;border-radius:16px;border:1.5px solid color-mix(in oklab,var(--j) 40%,transparent);background:var(--j-clara);color:var(--tinta);text-align:start}
.pt-sigue img{width:84px;height:63px;border-radius:11px;background:var(--j)}
.pt-sigue>span{flex:1;min-width:0;display:flex;flex-direction:column;gap:.22rem;line-height:1.2}
.pt-sigue strong{font-weight:750}
.pt-sigue small{color:var(--tinta-2);font-variant-numeric:tabular-nums}
.pt-sigue>svg{color:var(--j-tinta)}
.pt-avance{height:6px;border-radius:9px;background:linear-gradient(var(--j-tinta) 0 0) 0 0/var(--parte) 100% no-repeat,var(--filo)}

.pt-banda.pt-banda{display:flex;align-items:center;gap:.9rem;padding:.75rem 1rem .75rem .8rem;border:0;border-radius:18px;background:var(--marca);color:#2a2100;text-align:start}
.pt-banda.pt-banda:hover{background:#ffe166}
.pt-banda-hoja{position:relative;display:grid;place-items:center;width:50px;height:52px;padding-top:9px;border-radius:10px;background:#fff;color:#1b2340;font:800 1.55rem/1 var(--display);box-shadow:0 2px 0 rgb(80 60 0/.3);overflow:hidden}
.pt-banda-hoja::before{content:"";position:absolute;inset:0 0 auto;height:11px;background:#e5484d}
.pt-banda-texto{flex:1;display:flex;flex-direction:column;line-height:1.25}
.pt-banda-texto strong{font:800 1.3rem/1.1 var(--display)}
.pt-banda-texto small{font-size:.9rem;font-weight:550}

.pt-tarjetas{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(148px,46%),1fr));gap:.8rem;list-style:none;margin:0;padding:0}
@media (min-width:700px){.pt-tarjetas{grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:1rem}}
.pt-tarjetas li{display:grid}
.pt-tarjeta.pt-tarjeta{position:relative;display:flex;flex-direction:column;padding:0;border:0;border-radius:18px;overflow:hidden;background:var(--j);color:#fff;text-align:start;box-shadow:0 3px 0 var(--j-honda),0 14px 20px -16px var(--sombra);transition:transform .2s cubic-bezier(.3,1.5,.5,1)}
.pt-tarjeta.pt-tarjeta:active{transform:translateY(2px) scale(.985)}
.pt-tarjeta img{display:block;width:100%;height:auto;aspect-ratio:4/3}
.pt-tarjeta-pie{display:flex;flex-direction:column;gap:.15rem;flex:1;padding:.55rem .8rem .75rem;background:var(--j-honda)}
.pt-tarjeta-pie strong{font:800 1.28rem/1.05 var(--display)}
.pt-tarjeta-pie small{font-size:.8rem;line-height:1.25;color:rgb(255 255 255/.88)}
@media (hover:hover){.pt-tarjeta.pt-tarjeta:hover{transform:translateY(-3px)}}
.pt-sello{position:absolute;top:.5rem;right:.5rem;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#fff;color:#1b2340;box-shadow:0 2px 5px rgb(0 0 0/.3)}

.pt-racha{display:grid;grid-template-columns:auto 1fr;gap:.8rem 1rem;align-items:center;padding:1rem;border-radius:20px;background:var(--hoja);border:1.5px solid var(--filo)}
.pt-racha h2{font:800 1.45rem/1.1 var(--display)}
.pt-racha p{font-size:.88rem;color:var(--tinta-2);line-height:1.35;margin-top:.15rem}
.pt-racha-llama{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:#ff7a2f;color:#2b1000}
.pt-racha-llama path{fill:#ffd93b}
.pt-semana{grid-column:1/-1;display:grid;grid-template-columns:repeat(7,1fr);gap:.3rem;list-style:none;margin:0;padding:0;text-align:center;font-size:.78rem;font-weight:700;color:var(--tinta-2)}
.pt-semana li{display:flex;flex-direction:column;align-items:center;gap:.3rem}
.pt-semana i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;border:2px dashed var(--filo)}
.pt-semana .pt-hecho i{background:#ff7a2f;border:0;color:#2b1000}
.pt-semana .pt-hoy{color:var(--tinta)}
.pt-semana .pt-hoy:not(.pt-hecho) i{border:2.5px solid #ff7a2f}
.pt-retos{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:.6rem;list-style:none;margin:0;padding:0}
.pt-reto.pt-reto{display:flex;align-items:center;gap:.8rem;width:100%;min-height:68px;padding:.45rem .7rem .45rem .45rem;border-radius:16px;border:1.5px solid var(--filo);background:var(--hoja);color:var(--tinta);text-align:start}
.pt-reto.pt-reto:hover{background:var(--hoja-2)}
.pt-reto img{width:74px;height:56px;border-radius:11px;background:var(--j)}
.pt-reto>span:nth-of-type(1){flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}
.pt-reto strong{font-weight:750}
.pt-reto small{color:var(--tinta-2)}
.pt-reto b{font-variant-numeric:tabular-nums}
.pt-reto-ico{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--j);color:#fff}
.pt-reto-hecho .pt-reto-ico{background:var(--j-clara);color:var(--j-tinta)}

.pt-filtros{display:flex;flex-wrap:wrap;gap:.6rem}
.pt-filtros>*{flex:1 1 220px}
.pt-lista-juegos{min-height:46px;padding:.3rem .8rem;border-radius:13px;border:1.5px solid var(--filo);background:var(--hoja);color:var(--tinta);font-weight:600;font-size:1rem}
.pt-segmentos{display:flex;flex-wrap:wrap;gap:.45rem;border:0;margin:0;padding:0;min-width:0}
.pt-segmento{position:relative;flex:1 1 auto;display:grid}
.pt-segmento input{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;opacity:0;cursor:pointer}
.pt-segmento span{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:46px;padding:.3rem .8rem;border-radius:13px;border:1.5px solid var(--filo);background:var(--hoja);line-height:1.2;text-align:center}
.pt-segmento b{font-weight:680}
.pt-segmento small{font-size:.76rem;color:var(--tinta-2)}
.pt-segmento input:checked+span{background:var(--j);border-color:var(--j-honda);color:#fff}
.pt-segmento input:checked+span small{color:rgb(255 255 255/.9)}
.pt-segmento input:focus-visible+span{outline:3px solid light-dark(#1b2340,#ffd93b);outline-offset:2px}
.pt-tabla{display:flex;flex-direction:column;gap:.7rem}
.pt-lista{display:flex;flex-direction:column;gap:.45rem;list-style:none;margin:0;padding:0}
.pt-lista li{display:flex;align-items:center;gap:.7rem;min-height:54px;padding:.35rem .9rem .35rem .6rem;border-radius:14px;background:var(--hoja);border:1.5px solid var(--filo);color:var(--tinta)}
.pt-lista li>span:nth-of-type(2){flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}
.pt-lista strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:650}
.pt-lista small{color:var(--tinta-2)}
.pt-lista .pt-yo{border-color:var(--j-tinta);background:var(--j-clara)}
.pt-puesto{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;font:800 1rem/1 var(--display);color:var(--tinta-2)}
.pt-puesto[data-puesto='1']{background:#ffd93b;color:#3d2d00}.pt-puesto[data-puesto='2']{background:#cfd8e6;color:#263049}.pt-puesto[data-puesto='3']{background:#e9a66a;color:#3a1c00}
.pt-cara{display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:50%;background:oklch(.52 .12 var(--tono));color:#fff;font-weight:700;font-size:.76rem}
.pt-valor{font-weight:750;font-variant-numeric:tabular-nums}
.pt-cifras{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:.6rem;margin:0}
.pt-cifras div{display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-end;gap:.2rem;padding:.7rem .4rem;border-radius:15px;background:var(--hoja-2);text-align:center}
.pt-cifras dt{font-size:.78rem;line-height:1.2;color:var(--tinta-2)}
.pt-cifras dd{margin:0;font:800 1.55rem/1 var(--display);font-variant-numeric:tabular-nums}
.pt-caja{padding:.9rem 1rem;border-radius:18px;background:var(--hoja);border:1.5px solid var(--filo)}
.pt-caja h2{display:flex;align-items:center;gap:.7rem}
.pt-caja h2 img{width:56px;height:42px;border-radius:9px;background:var(--j)}
.pt-mapa{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:380px}
.pt-mapa i{display:grid;place-items:center;height:30px;border-radius:7px;font-style:normal;font-size:.72rem;font-weight:650;background:color-mix(in oklab,#ff7a2f calc(var(--grado)*25%),var(--hoja-2));color:light-dark(#3a4364,color-mix(in oklab,#2b1000 calc(var(--grado)*25%),#c3cce6))}
.pt-mapa .pt-futuro{opacity:.4}
.pt-mapa .pt-hoy{outline:2px solid var(--tinta);outline-offset:-1px}
.pt-mia table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:.92rem}
.pt-mia :is(th,td){padding:.5rem .25rem;text-align:end;font-weight:600}
.pt-mia thead th{font-size:.76rem;color:var(--tinta-2)}
.pt-mia tbody :is(th,td){border-top:1.5px solid var(--filo)}
.pt-mia :is(th,td):first-child{text-align:start}

.mz-hoja{position:fixed;inset:var(--hoja-arriba,0px) 0 var(--hoja-abajo,0px);width:100%;height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;color:var(--tinta);overflow:hidden}
.mz-hoja[open]{display:flex;align-items:flex-end;justify-content:center}
.mz-hoja::backdrop{background:rgb(10 14 30/.6)}
.mz-hoja-caja{display:flex;flex-direction:column;width:min(100%,540px);max-height:calc(var(--hoja-alto,90vh) - 14px);border-radius:24px 24px 0 0;background:var(--papel);overflow:hidden}
.mz-hoja-asa{align-self:center;width:42px;height:5px;margin:.55rem 0 0;border-radius:9px;background:var(--filo)}
.mz-hoja-cab{display:flex;align-items:center;gap:.6rem;padding:.5rem .9rem .5rem 1.2rem;border-right:var(--hoja-tapa,0px) solid transparent}
.mz-hoja-cab h2{flex:1;font:800 1.55rem/1.1 var(--display)}
.mz-hoja-cuerpo{overflow-y:auto;overscroll-behavior:contain;padding:.2rem 1.2rem 1.2rem;display:flex;flex-direction:column;gap:.9rem;line-height:1.5}
.mz-hoja-cuerpo:empty{display:none}
.mz-hoja-pie{display:flex;gap:.6rem;padding:.8rem 1.2rem calc(1rem + env(safe-area-inset-bottom,0px));border-top:1.5px solid var(--filo)}
.mz-hoja-pie>*{flex:1 1 0;padding-inline:.6rem}
@media (min-width:620px){.mz-hoja[open]{align-items:center}.mz-hoja-caja{border-radius:24px;max-height:calc(var(--hoja-alto,90vh) - 24px)}.mz-hoja-asa{display:none}.mz-hoja-cab{padding-top:1rem}.mz-hoja-corta .mz-hoja-caja{width:min(100%,430px)}}
.mz-elegir{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:.6rem}
.mz-opcion.mz-opcion{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.35rem;min-height:88px;padding:.7rem;border-radius:16px;border:1.5px solid var(--filo);background:var(--hoja);color:var(--tinta);font-weight:650}
.mz-opcion small{color:var(--tinta-2);font-weight:500}
.pt-ficha{display:flex;flex-direction:column;gap:.8rem}
.pt-ficha h3{font-size:.95rem}
.pt-ficha-cab{display:flex;align-items:center;gap:1rem}
.pt-ficha-cab img{width:124px;height:93px;border-radius:15px;background:var(--j)}
.pt-ficha-cab p{line-height:1.4}
.pt-ficha-marca{display:flex;align-items:center;gap:.4rem;font-size:.9rem;color:var(--tinta-2)}
.pt-dos{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.6rem}
.pt-ayuda{display:flex;flex-direction:column;gap:.9rem;list-style:none;margin:0 0 1rem;padding:0}
.pt-ayuda li{display:grid;grid-template-columns:112px 1fr;gap:1rem;align-items:center}
.pt-ayuda li>:only-child{grid-column:1/-1}
.pt-ayuda figure{margin:0;display:grid;place-items:center;height:112px;border-radius:15px;background:var(--j-clara);overflow:hidden}
.pt-ayuda figure svg{display:block;width:100%;height:100%}
.pt-ayuda h3{font-size:1rem}
.pt-ayuda p{font-size:.93rem;line-height:1.42}
.pt-ayuda ul{margin:0;padding-left:1.1rem;font-size:.93rem;line-height:1.42}
.pt-menu{display:flex;flex-direction:column;gap:.2rem}
.pt-menu>button{display:flex;align-items:center;gap:.8rem;min-height:50px;padding:.4rem .5rem;border:0;border-radius:12px;background:none;color:var(--tinta);font-weight:620;text-align:start}
.pt-menu>button:hover{background:var(--hoja-2)}
.pt-fila{position:relative;display:flex;align-items:center;gap:.8rem;min-height:50px;padding:.3rem .5rem;cursor:pointer}
.pt-fila>span{flex:1;display:flex;flex-direction:column;font-weight:620;line-height:1.3}
.pt-fila small{font-weight:450;color:var(--tinta-2)}
.pt-fila input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.pt-palanca{position:relative;flex:none;width:52px;height:31px;border-radius:99px;background:light-dark(#a9b4cb,#4b557a);transition:background-color .2s}
.pt-palanca::after{content:"";position:absolute;left:4px;top:3.5px;width:24px;height:24px;border-radius:50%;background:#fff;transition:translate .22s cubic-bezier(.3,1.5,.5,1)}
.pt-fila input:checked~.pt-palanca{background:var(--j)}
.pt-fila input:checked~.pt-palanca::after{translate:20px 0}
.pt-fila input:focus-visible~.pt-palanca{outline:3px solid light-dark(#1b2340,#ffd93b);outline-offset:2px}

.pt-partida{height:var(--pt-alto,640px);display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr);gap:8px;padding:8px;border-radius:20px;overflow:hidden;background:linear-gradient(var(--raya) 1px,transparent 1px) 0 10px/20px 20px,linear-gradient(90deg,var(--raya) 1px,transparent 1px) 10px 0/20px 20px,var(--papel);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.pt-plena{position:fixed;inset:0;z-index:2147483000}
.pt-plena .pt-partida{height:100dvh;border-radius:0;padding:calc(8px + env(safe-area-inset-top,0px)) calc(8px + env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) calc(8px + env(safe-area-inset-left,0px))}
.pt-plena .pt-salon{height:100dvh;overflow:auto;padding:12px;background:var(--papel)}
.pt-barra{display:flex;align-items:center;gap:.45rem;min-height:48px}
.pt-plena .pt-barra{padding-right:116px}
.pt-nombre.pt-nombre{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-height:46px;padding:0 .4rem;border:0;border-radius:12px;background:none;color:var(--tinta);text-align:start;line-height:1.1}
.pt-nombre.pt-nombre:hover{background:var(--hoja-2)}
.pt-nombre strong{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:800 1.24rem/1.1 var(--display)}
.pt-nombre small{display:flex;align-items:center;gap:.3rem;max-width:100%;font-size:.84rem;font-weight:620;color:var(--tinta-2);white-space:nowrap}
.pt-nombre small span:first-child{overflow:hidden;text-overflow:ellipsis}
.pt-tiempo{font-variant-numeric:tabular-nums;color:var(--tinta)}
.pt-hueco{position:relative;min-width:0;min-height:0}
.pt-escena{position:absolute;inset:0;container-type:size;touch-action:manipulation}
.pt-escena:focus{outline:none}
.pt-plena .pt-escena{touch-action:none}
.pt-tapada{visibility:hidden}
.pt-pausa{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:1.5rem;border-radius:18px;background:repeating-linear-gradient(45deg,var(--hoja-2) 0 14px,var(--hoja) 14px 28px)}
.pt-pausa h2{font:800 2.2rem/1 var(--display);padding:.3rem .9rem;border-radius:12px;background:var(--hoja)}
.pt-pausa .mz-boton{max-width:260px}
.pt-cinta{position:absolute;inset:8px 8px auto;z-index:6;display:grid;place-items:center;pointer-events:none}
.pt-cinta-baja{top:46%}
.pt-cinta p{max-width:min(100%,430px);padding:.6rem .95rem;border-radius:14px;background:light-dark(#1b2340,#f4f7fc);color:light-dark(#fff,#1b2340);font-size:.94rem;font-weight:600;line-height:1.35;text-align:center;box-shadow:0 10px 22px -10px rgb(0 0 0/.6)}
.pt-cinta .pt-cinta-mal{background:#c9302c;color:#fff}
.pt-espera{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;color:var(--tinta-2);font-weight:600}
.pt-espera i{width:58px;height:58px;border-radius:12px;background:conic-gradient(var(--j) 25%,var(--j-clara) 0 50%,var(--j) 0 75%,var(--j-clara) 0);animation:pt-gira 1.1s cubic-bezier(.6,0,.3,1) infinite}
@keyframes pt-gira{to{rotate:180deg}}
.pt-pie{display:flex;justify-content:center;gap:6px;min-width:0}
.pt-pie:empty{display:none}
.pt-util.pt-util{position:relative;flex:1 1 0;min-width:44px;max-width:112px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.15rem;min-height:54px;padding:.3rem .1rem;border-radius:14px;border:1.5px solid var(--filo);background:var(--hoja);color:var(--tinta);font-size:.76rem;font-weight:650;line-height:1.1}
.pt-util.pt-util:hover{background:var(--hoja-2)}
.pt-util:disabled{opacity:.45}
.pt-util-texto{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pt-util[aria-pressed=true],.pt-util.pt-util[aria-pressed=true]:hover,.pt-util.pt-util-primaria,.pt-util.pt-util-primaria:hover{background:var(--j);border-color:var(--j-honda);color:#fff}
.pt-util[data-cuenta]::after{content:attr(data-cuenta);position:absolute;top:-5px;right:-3px;min-width:21px;height:21px;padding:0 5px;border-radius:99px;background:var(--marca);color:#2a2100;font-weight:800;font-size:.74rem;line-height:21px;text-align:center}
@media (max-height:480px) and (min-width:560px){
.pt-partida{grid-template:minmax(0,1fr)/112px minmax(0,1fr) 78px}
.pt-barra,.pt-plena .pt-barra{flex-direction:column;align-items:flex-start;padding:0}
.pt-nombre.pt-nombre{flex:0 1 auto;width:100%;gap:.25rem}
.pt-nombre strong{white-space:normal;font-size:1.12rem}
.pt-nombre small{flex-wrap:wrap}
.pt-barra [data-menu]{margin-top:auto}
.pt-pie{flex-direction:column;justify-content:flex-end}
.pt-util.pt-util{flex:0 1 54px;width:100%;min-height:44px}
}

.pt-final{display:flex;flex-direction:column;gap:.8rem;text-align:center}
.pt-final-lamina{position:relative;align-self:center;width:176px}
.pt-final-lamina img,.pt-final-lamina>svg{display:block;width:100%;height:auto;border-radius:18px;background:var(--j);box-shadow:0 0 0 5px var(--hoja),0 14px 22px -12px var(--sombra)}
.pt-final:not(.pt-final-bien) .pt-final-lamina img{filter:saturate(.35)}
.pt-final-lamina .pt-sello{top:auto;bottom:-12px;right:-12px;width:46px;height:46px;background:var(--mal);color:light-dark(#fff,#1b2340)}
.pt-final-bien .pt-final-lamina .pt-sello{background:var(--bien)}
.pt-final-frase{font-size:1.02rem;margin-top:.4rem}
.pt-record{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;align-self:center;padding:.35rem .9rem;border-radius:99px;background:var(--marca);color:#2a2100;font-weight:750}
.pt-final-familia:empty{display:none}
.pt-final-familia h3{margin-bottom:.5rem;font-size:.98rem;text-align:start}
.pt-final-familia .pt-lista{text-align:start}
@media (prefers-reduced-motion:no-preference){
.mz-hoja[open] .mz-hoja-caja{animation:pt-sube .34s cubic-bezier(.2,1.1,.3,1)}
.mz-hoja[open]::backdrop{animation:pt-luz .22s}
.mz-hoja.mz-se-va{display:flex;align-items:flex-end;justify-content:center;pointer-events:none}
.mz-se-va .mz-hoja-caja{animation:pt-baja .17s ease-in both}
.pt-final-bien .pt-sello{animation:pt-estampa .4s .25s cubic-bezier(.3,1.6,.5,1) both}
}
@media (prefers-reduced-motion:no-preference) and (min-width:620px){.mz-hoja.mz-se-va{align-items:center}}
@keyframes pt-sube{from{translate:0 70px;opacity:0}}
@keyframes pt-baja{to{translate:0 40px;opacity:0}}
@keyframes pt-luz{from{opacity:0}}
@keyframes pt-estampa{from{scale:2.4;opacity:0}}
`;
