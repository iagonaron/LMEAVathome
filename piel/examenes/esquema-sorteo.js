/* LM at home · EXAMEN DE RITMO (GE) Y RITMO ENTONADO (GP) · esquema + sorteo A/B + cuenta atrás
   (7-nov-2026, Iago) «La pantalla con el esquema, con el sorteo, que haya una cuenta atrás de 5 minutos que yo active…
   en ritmo entonado también la previa de la escala y el arpegio… cuando queden 5 segundos: ya puedes dar la vuelta a la
   hoja, empieza el estudio.» El sorteo se guarda en suite_sorteo_examen y lo leen las apps de corrección.
   Lo abre piel/apps/portal.js (sección 21, icono del metrónomo, solo Tester/Protester) con el material ya descifrado:
     window.LMExamenRitmo.abrir({ datos, grupos:['4A','4B'], trim, sb, anon, cuenta })   (el primero, el de la clase de ahora)
   datos = { grado:'GE'|'GP', materia:'ritmo'|'ritmo_entonado', titulo, propuestas:[{id,nombre,svg}], previa:{svg,titulo,notas:[{id,midi}]}|null }
   (7-nov, 11:10) El sorteo, con movimiento fluido (barajeo de cartas) a petición de Iago, aunque el aula vaya justa de fotogramas. */
(function () {
  'use strict';
  var ESTUDIO = 300, VUELTA = 5;
  var S = null;   /* estado de la pantalla abierta */

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function css() {
    if (document.getElementById('lm-exr-css')) return;
    var st = el('style'); st.id = 'lm-exr-css';
    st.textContent =
      /* (10-nov-2026, Iago en el aula) «el vídeo de los intervalos se sigue viendo a tirones»: el vídeo ya va perfecto (4 px por
         fotograma, 60 fps), pero debajo de esta pantalla el portal seguía animando a escondidas (manchas difuminadas de las tarjetas,
         campana, latidos…) y en el ordenador del aula eso le roba fotogramas. Mientras está abierta, lo de debajo ni se pinta ni se anima. */
      'html.lm-exr-on body>*:not(#lm-exr):not(#lm-exr-reloj):not(#lm-exr-res){visibility:hidden!important}' +
      'html.lm-exr-on body>*:not(#lm-exr) *,html.lm-exr-on body::before,html.lm-exr-on body::after{animation-play-state:paused!important}' +
      '#lm-exr{--acc:#22c98a;position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147482995;background:#fff;color:#0b1320;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;display:flex;flex-direction:column}' +
      '#lm-exr .cab{display:flex;align-items:center;justify-content:space-between;padding:12px 22px 8px;border-bottom:1.5px solid var(--acc)}' +
      '#lm-exr .lm{font-weight:900;font-size:22px;line-height:1;min-width:180px}#lm-exr .lm i{font-family:Georgia,serif;font-weight:400;color:#8a93b3;font-size:16px;margin-left:5px}' +
      '#lm-exr .lm small{display:block;font-size:8.5px;letter-spacing:.22em;color:var(--acc);font-weight:800;margin-top:4px}' +
      '#lm-exr .tit{text-align:center}#lm-exr .tit b{font-weight:900;font-size:30px}#lm-exr .tit b span{font-weight:300}' +
      '#lm-exr .tit div{font-size:11px;letter-spacing:.28em;color:var(--acc);font-weight:800;margin-top:4px}' +
      '#lm-exr .der{min-width:180px;display:flex;justify-content:flex-end;gap:6px}' +
      '#lm-exr button{font:700 13px "Helvetica Neue",Arial,sans-serif;border:1px solid #d1d5db;background:#fff;color:#0b1320;border-radius:9px;padding:8px 12px;cursor:pointer}' +
      '#lm-exr button.on{background:var(--acc);border-color:var(--acc);color:#fff}#lm-exr button:disabled{opacity:.45;cursor:default}' +
      '#lm-exr .x{width:40px;height:38px;padding:0;font-size:18px}' +
      '#lm-exr .cuerpo{flex:1;min-height:0;display:flex;gap:22px;padding:14px 22px 16px}' +
      '#lm-exr .esq{flex:1;min-width:0;display:flex;flex-direction:column;position:relative}' +
      '#lm-exr .esq .props{display:flex;gap:6px;margin-bottom:6px}' +
      '#lm-exr .lienzo{flex:1;min-height:0;display:flex;justify-content:center;align-items:flex-start}' +
      '#lm-exr .lienzo svg{max-width:100%;max-height:100%;width:auto;height:100%}' +
      '#lm-exr .pan{width:360px;display:flex;flex-direction:column;background:#f4f7f5;border-radius:16px;padding:14px}' +
      '#lm-exr .pan h3{margin:0 0 8px;font-size:11px;letter-spacing:.2em;color:#6b7280;font-weight:800}' +
      '#lm-exr ol{position:relative;list-style:none;margin:0;padding:0;flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column}' +
      '#lm-exr li{display:flex;align-items:center;justify-content:space-between;flex:1 1 0;min-height:22px;max-height:38px;margin-bottom:4px;padding:0 10px;background:#fff;border-radius:9px;border:1px solid #e5e7eb;font-size:16px;font-weight:500}' +
      '#lm-exr li .n{display:inline-block;width:24px;color:#6b7280;font-size:12px}' +
      '#lm-exr li .ab{width:34px;height:26px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;visibility:hidden}' +
      '#lm-exr li .ab.A{visibility:visible;background:var(--acc);color:#fff}#lm-exr li .ab.B{visibility:visible;background:#fff;color:var(--acc);box-shadow:inset 0 0 0 2px var(--acc)}' +
      '#lm-exr li{will-change:transform;box-shadow:0 1px 2px rgba(11,19,32,.08)}#lm-exr li.flash{background:#dcfce7}#lm-exr li.ya{border-color:var(--acc);box-shadow:0 0 0 2px var(--acc);font-weight:800}#lm-exr li.hecho{opacity:.45}' +
      '#lm-exr .bts{display:flex;gap:8px;margin-top:10px}#lm-exr .bts button{flex:1;padding:12px 8px;font-size:14px}' +
      '#lm-exr .go{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:800;letter-spacing:.06em}' +
      '#lm-exr .res{font-size:12px;color:#6b7280;margin-top:8px;text-align:center;min-height:16px}' +
      '#lm-exr .reloj{display:none;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:10px}' +
      '#lm-exr .reloj b{font-size:96px;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:.02em}' +
      '#lm-exr .reloj.ambar b{color:#d97706}#lm-exr .reloj.rojo b{color:#dc2626}#lm-exr .reloj span{font-size:13px;color:#6b7280;letter-spacing:.18em;font-weight:800}' +
      '#lm-exr .lista{display:flex;flex-direction:column;flex:1;min-height:0}#lm-exr.estudiando .lista{display:none}#lm-exr.estudiando .reloj{display:flex}' +
      '#lm-exr .velo{display:none;position:absolute;top:0;left:0;right:0;bottom:0;background:rgba(11,19,32,.93);color:#fff;border-radius:14px;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:20px;text-align:center}' +
      '#lm-exr .velo.on{display:flex}#lm-exr .velo h2{margin:0;font-size:30px;font-weight:900}#lm-exr .velo p{margin:0;font-size:18px;opacity:.85}' +
      '#lm-exr .velo .pv{width:100%;background:#fff;border-radius:12px;padding:8px}#lm-exr .velo .pv svg{width:100%;height:auto;display:block}' +
      '#lm-exr .velo .grande{font-size:120px;font-weight:900;line-height:1}' +
      /* (7-nov, 14:57) previa interactiva: ▶ y «Siguiente» en cada etapa, ▶ por salto, 3-2-1 en azul */
      '#lm-exr .velo .pv{position:relative}#lm-exr .velo .gbts{position:relative;height:52px;margin-top:-46px}' +
      /* (16:15, Iago) «botón de play circular, discreto, azul, con el play en blanco, debajo de cada compás. Minimalista» */
      '#lm-exr .velo .gbts button{position:absolute;top:8px;left:0;transform:translateX(-50%);width:32px!important;height:32px!important;min-width:0!important;min-height:0!important;max-width:32px;padding:0!important;margin:0!important;border:0!important;border-radius:50%!important;background:var(--acc)!important;font-size:0!important;line-height:0!important;cursor:pointer;box-shadow:none!important;opacity:.9}' +
      '#lm-exr .velo .gbts button::after{content:"";position:absolute;left:12px;top:9px;width:0;height:0;border-style:solid;border-width:7px 0 7px 11px;border-color:transparent transparent transparent #fff}' +
      '#lm-exr .velo .gbts button.son{opacity:1;box-shadow:0 0 0 4px rgba(29,78,216,.25)!important}' +
      '#lm-exr .velo{overflow-y:auto}#lm-exr .velo .pv svg{max-height:34vh}' +
      '#lm-exr .velo .cinta{width:100%;overflow:hidden;background:#fff;border-radius:12px;padding:8px 0;position:relative}#lm-exr .velo .cinta-in{will-change:transform}#lm-exr .velo .cinta-clave{position:absolute;left:0;top:8px;background:#fff;pointer-events:none;z-index:1}#lm-exr .velo .cinta svg{display:block;max-height:none}' +
      /* (16:24, Iago) «el botón escuchar tiene que ser play pause… minimalista»: un solo botón redondo ▶ / ❚❚ */
      '#lm-exr .velo .pbts .p-play{position:relative;width:54px!important;height:54px!important;min-width:0!important;padding:0!important;border-radius:50%!important;background:var(--acc)!important;font-size:0!important}' +
      '#lm-exr .velo .pbts .p-play::after{content:"";position:absolute;left:21px;top:16px;border-style:solid;border-width:11px 0 11px 17px;border-color:transparent transparent transparent #fff}' +
      '#lm-exr .velo .pbts .p-play.son::after{left:19px;top:17px;width:5px;height:20px;border:0;background:#fff;box-shadow:11px 0 0 #fff}' +
      '#lm-exr .velo .pbts .p-play.carga{opacity:.55}' +
      '#lm-exr .velo .mtz{display:flex;align-items:center;justify-content:center;gap:34px;padding:22px 10px;color:#0b1320}#lm-exr .velo .mtz i{font:italic 700 46px/1 Georgia,"Times New Roman",serif}' +
      '#lm-exr .velo .mtz span{display:inline-block;width:110px;height:34px;position:relative}#lm-exr .velo .mtz span::before,#lm-exr .velo .mtz span::after{content:"";position:absolute;left:0;right:0;top:50%;height:2px;background:#0b1320}' +
      '#lm-exr .velo .mtz .cre::before{transform-origin:left center;transform:rotate(-8deg)}#lm-exr .velo .mtz .cre::after{transform-origin:left center;transform:rotate(8deg)}' +
      '#lm-exr .velo .mtz .dim::before{transform-origin:right center;transform:rotate(8deg)}#lm-exr .velo .mtz .dim::after{transform-origin:right center;transform:rotate(-8deg)}' +
      '#lm-exr .velo .pbts .p-sig{font-size:18px!important;padding:12px 22px!important}' +
      '#lm-exr .velo .cinta-vid{display:block;width:100%;border-radius:12px;background:#fff}#lm-exr .velo .amb{display:flex;gap:28px;justify-content:center;flex-wrap:wrap;width:100%}#lm-exr .velo .amb-c{background:#fff;border-radius:12px;width:min(280px,40vw);padding:14px 16px 16px;display:flex;flex-direction:column;align-items:center;gap:6px}#lm-exr .velo .amb-c>b{color:#1e3a8a;font-size:15px;letter-spacing:.12em;text-transform:uppercase}#lm-exr .velo .amb-s{width:100%}#lm-exr .velo .amb-p{width:36px!important;height:36px!important;min-width:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:var(--acc)!important;position:relative;cursor:pointer;font-size:0!important}#lm-exr .velo .amb-p::after{content:"";position:absolute;left:14px;top:11px;border-style:solid;border-width:7px 0 7px 11px;border-color:transparent transparent transparent #fff}#lm-exr .velo .amb-p.son{box-shadow:0 0 0 3px rgba(255,255,255,.55)!important}#lm-exr .velo .cinta .cinta-int{position:absolute;top:6px;z-index:2;color:#1e3a8a;font-weight:800;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:.01em;pointer-events:none}#lm-exr .velo .cinta .barra{position:absolute;width:3px;background:var(--acc);border-radius:2px;z-index:2;pointer-events:none}' +
      '#lm-exr .velo .pbts{display:flex;gap:16px;align-items:center}#lm-exr .velo .pbts button{font:800 22px/1 "Helvetica Neue",Arial,sans-serif;padding:14px 28px;border-radius:12px;border:0;cursor:pointer;background:#fff;color:#0b1320}' +
      '#lm-exr .velo .pbts .p-sig.fin{background:#16a34a;color:#fff}' +
      '#lm-exr .velo .pasos{display:flex;gap:8px}#lm-exr .velo .pasos i{width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.28)}#lm-exr .velo .pasos i.on{background:#fff}' +
      /* (7-nov-2026, 16:33, Iago) «estética minimalista y estilo el portal… el tono azul del apartado de entonación… full coherente»:
         la piel del portal at home (azul noche, tarjetas con filo fino, Helvetica) y el color de cada apartado
         (entonación #5b9dff, ritmo #22c98a, como en el portal). Las partituras, sobre papel blanco. */
      '#lm-exr{background:linear-gradient(180deg,#0b1f4d 0%,#0a1430 32%,#060a18 70%,#02030a 100%);color:#e9edff}' +
      '#lm-exr .cab{border-bottom:1px solid #1e2a52}#lm-exr .lm{color:#fff}#lm-exr .lm i{color:#aeb6d6}#lm-exr .tit b{color:#fff}' +
      '#lm-exr button{background:transparent;border:1px solid #1e2a52;color:#e9edff;border-radius:10px}#lm-exr button:hover:not(:disabled){border-color:var(--acc)}' +
      '#lm-exr button.on,#lm-exr .go{background:var(--acc);border-color:var(--acc);color:#0a1028}' +
      '#lm-exr .pan{background:#0d142e;border:1px solid #1e2a52}#lm-exr .pan h3,#lm-exr .res,#lm-exr .reloj span{color:#8b97c4}' +
      '#lm-exr li{background:#111b3d;border:1px solid #1e2a52;color:#e9edff;box-shadow:none}#lm-exr li .n{color:#8b97c4}' +
      '#lm-exr li.ya{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}#lm-exr li.flash{background:#16234a}' +
      '#lm-exr li .ab.A{color:#0a1028}#lm-exr li .ab.B{background:transparent}' +
      '#lm-exr .reloj b{color:#fff}' +
      '#lm-exr .lienzo{background:#fff;border-radius:12px;padding:10px}' +
      '#lm-exr .velo{background:rgba(10,16,40,.97);border:1px solid #1e2a52}#lm-exr .velo{border-radius:10px}#lm-exr .velo p{color:#8b97c4;opacity:1}' +
      '#lm-exr .velo .pbts .p-sig{background:transparent!important;border:1px solid #1e2a52!important;color:#e9edff!important;border-radius:10px!important}' +
      '#lm-exr .velo .pbts .p-sig:hover{border-color:var(--acc)!important}' +
      '#lm-exr .velo .pbts .p-sig.fin{background:var(--acc)!important;border-color:var(--acc)!important;color:#fff!important;font-weight:800!important;letter-spacing:.06em}' +
      '#lm-exr .b-est{text-transform:uppercase;letter-spacing:.06em;font-weight:800}#lm-exr .b-est:not(:disabled){background:var(--acc)!important;border-color:var(--acc)!important;color:#fff!important}' +
      '#lm-exr .velo .gbts button.son{box-shadow:0 0 0 3px rgba(255,255,255,.55)!important}' +
      '#lm-exr .velo .pasos i{background:#1e2a52}#lm-exr .velo .pasos i.on{background:var(--acc)}' +

      '#lm-exr .c321{position:absolute;top:14px;right:14px;width:190px;height:190px;z-index:6;border-radius:24px;background:var(--acc);opacity:.9;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;box-shadow:0 10px 40px rgba(0,0,0,.35)}' +
      '#lm-exr .c321 b{font:900 130px/1 "Helvetica Neue",Arial,sans-serif;animation:lmx321 .7s ease-out both}#lm-exr .c321 span{font:800 15px/1 "Helvetica Neue",Arial,sans-serif;opacity:.9}' +
      '@keyframes lmx321{from{transform:scale(1.35);opacity:0}25%{opacity:1}to{transform:scale(1);opacity:1}}' +
      '#lm-exr .grp{display:flex;gap:6px;margin-bottom:10px}#lm-exr .grp button{flex:1}' +
      '#lm-exr .pila{position:relative;width:100%;height:100%}#lm-exr .pila img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:contain;transition:opacity 1.6s ease}' +
      '#lm-exr .rmini{display:none;position:absolute;top:6px;right:6px;padding:8px 14px;border-radius:12px;background:rgba(11,19,32,.88);color:#fff;font:800 28px/1 "Helvetica Neue",Arial,sans-serif;font-variant-numeric:tabular-nums;z-index:3}' +
      '#lm-exr .rmini.ambar{background:#d97706}#lm-exr .rmini.rojo{background:#dc2626}#lm-exr.conpartitura .pan{display:none}#lm-exr.conpartitura .rmini{display:block}#lm-exr.conpartitura .props{visibility:hidden}' +
      '#lm-exr .reloj.pausa b,#lm-exr .rmini.pausa{opacity:.45}#lm-exr .reloj b,#lm-exr .rmini{cursor:pointer}#lm-exr.clase .velo{position:absolute;inset:0}#lm-exr.clase .esq{flex:1}#lm-exr .pan-clase{width:240px;justify-content:center}#lm-exr .pan-clase .bts{flex-direction:column;gap:12px}#lm-exr .pan-clase .bts button{padding:20px 8px;font-size:18px;font-weight:800;letter-spacing:.08em}#lm-exr-reloj{position:fixed;bottom:calc(14px + env(safe-area-inset-bottom,0px));right:calc(14px + env(safe-area-inset-right,0px));z-index:2147483600;padding:10px 18px;border-radius:12px;background:rgba(13,20,46,.92);border:1px solid #1e2a52;color:#fff;font:800 40px/1 "Helvetica Neue",Arial,sans-serif;font-variant-numeric:tabular-nums;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.35)}#lm-exr .velo .lecc{display:flex;flex-direction:column;align-items:center;gap:6px}#lm-exr .velo .lecc small{font-size:16px;letter-spacing:.2em;text-transform:uppercase;color:#8b97c4}#lm-exr .velo .lecc b{font-size:clamp(64px,11vw,150px);font-weight:900;line-height:1;color:#fff}#lm-exr .velo .lecc span{font-size:28px;font-weight:800;color:var(--acc);font-variant-numeric:tabular-nums}#lm-exr-res{position:fixed;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:2147483600;width:250px;box-sizing:border-box;padding:12px 14px;border-radius:12px;background:rgba(13,20,46,.92);border:1px solid #1e2a52;color:#e9edff;font:14px/1.35 "Helvetica Neue",Arial,sans-serif;display:flex;flex-direction:column;gap:6px;pointer-events:none}#lm-exr-res b{font-size:16px;color:#5b9dff}#lm-exr-res p{margin:0}#lm-exr-res i{display:block;font-style:normal;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#8b97c4}#lm-exr-res em{font-family:Georgia,serif;font-style:italic;font-size:16px}#lm-exr-reloj.ambar{background:#d97706}#lm-exr-reloj.rojo{background:#dc2626}#lm-exr-reloj.pausa{opacity:.45}#lm-exr .sig{display:none}#lm-exr.llamando .sig{display:flex}';
    /* (8-nov-2026) Intervalia PRO de examen: tras EMPEZAR, fuera cabecera y panel; arriba una barra discreta y el ejercicio enmarcado a todo lo que da la pantalla */
    st.textContent += '#lm-exr.iv .reloj,#lm-exr.iv .iv-barra{display:none}#lm-exr.iv .lienzo{align-items:center}' +
      '#lm-exr .iv-dos{width:100%;height:100%;display:flex;flex-direction:column;gap:1.2vh}#lm-exr .iv-uno{flex:1;min-height:0;display:flex;align-items:center;gap:10px}' +
      '#lm-exr .iv-uno img{flex:1;min-width:0;height:100%;object-fit:contain;display:block}#lm-exr .iv-uno .iv-ab{flex:none}' +
      '#lm-exr .iv-quien{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:46vw}#lm-exr .iv-sig2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#lm-exr.iv.llamando .cab,#lm-exr.iv.llamando .pan,#lm-exr.iv.llamando .props{display:none}#lm-exr.iv.llamando .cuerpo{padding:8px 10px 10px;gap:0}' +
      '#lm-exr.iv.llamando .iv-barra{display:flex;align-items:center;gap:10px;height:32px;margin:0 0 6px;padding:0 4px;color:#c9d6ff;font:600 13px/1 "Helvetica Neue",Arial,sans-serif}' +
      '#lm-exr .iv-n{opacity:.6;min-width:34px}#lm-exr .iv-ab{min-width:26px;height:26px;border-radius:6px;background:var(--acc);color:#fff;font:900 15px/26px "Helvetica Neue",Arial,sans-serif;text-align:center}' +
      '#lm-exr .iv-quien{font:800 17px/1 "Helvetica Neue",Arial,sans-serif;color:#fff}#lm-exr .iv-sig2{flex:1;opacity:.55;font-size:12px;margin-left:4px}' +
      '#lm-exr .iv-barra button{margin:0;height:28px;padding:0 14px;width:auto;border-radius:7px;border:1px solid var(--acc);background:transparent;color:#fff;font:700 13px/1 "Helvetica Neue",Arial,sans-serif;cursor:pointer}' +
      '#lm-exr .iv-barra .iv-lista{width:28px;padding:0;border-color:#2a3a6a;color:#c9d6ff}' +
      '#lm-exr.iv.llamando .lienzo{padding:0;background:transparent}#lm-exr .iv-ej{width:100%;height:100%;box-sizing:border-box;border:4px solid var(--acc);border-radius:12px;background:#fff;padding:1.2vh 1.2vw;display:flex}' +
      '#lm-exr .iv-ej img{width:100%;height:100%;object-fit:contain;display:block;-webkit-user-select:none;user-select:none}' +
      '#lm-exr .iv-ini{margin:auto;text-align:center;color:#0b1320}#lm-exr .iv-ini b{display:block;font:900 54px/1.1 "Helvetica Neue",Arial,sans-serif}#lm-exr .iv-ini b span{color:var(--acc)}' +
      '#lm-exr .iv-ini small{display:block;margin-top:10px;font:800 13px/1 "Helvetica Neue",Arial,sans-serif;letter-spacing:.2em;color:#6b7280}' +
      /* (3-dic-2026) referencia tonal: «Tiempo en pausa» en el reloj, en azul y latiendo */
      '#lm-exr .reloj.rt span{color:#5b9dff!important}#lm-exr .reloj.rt b{color:#5b9dff!important;animation:lmRtLat 1.6s ease-in-out infinite}' +
      '#lm-exr .rmini.rt{background:#1d4ed8}#lm-exr .velo .rt-pie{font-size:15px;opacity:.7}#lm-exr .velo p b{color:#5b9dff}' +
      /* (3-dic-2026, 18:00, Iago en el examen) «durante el tiempo de estudio quiero que se siga viendo el orden de los alumnos y a quién le ha tocado qué ejercicio»: la lista del sorteo se queda y el reloj va debajo, más pequeño */
      '#lm-exr.estudiando .lista{display:flex}#lm-exr.estudiando .lista .bts,#lm-exr.estudiando .lista .res,#lm-exr.estudiando .lista .rt-info{display:none}' +
      '#lm-exr.estudiando .reloj{flex:0 0 auto;gap:2px;margin-top:10px;padding-top:10px;border-top:1px solid #1e2a52}#lm-exr.estudiando .reloj b{font-size:68px;line-height:1}' +
      '#lm-exr.estudiando .reloj .b-fin{margin-top:4px}' +
      '@keyframes lmRtLat{0%,100%{opacity:1}50%{opacity:.45}}#lm-exr .rt-info{margin-top:10px;font:700 13px/1.3 "Helvetica Neue",Arial,sans-serif;color:#8b97c4;text-align:center}';
    document.head.appendChild(st);
  }

  /* ---------- sonido (la previa) ---------- */
  var AC = null;
  function tono(midi, dur, vol) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.resume) AC.resume();
      var t = AC.currentTime, o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain();
      o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = o2.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
      o.connect(g); o2.connect(g); g.connect(AC.destination); o.start(t); o2.start(t); o.stop(t + dur); o2.stop(t + dur);
    } catch (e) {}
  }
  /* (7-nov 17:00, Iago) el 3-2-1 «más sonido digital neutro, sin más», ni percutido ni fuerte: un bip de onda pura, suave. */
  function bip(alto) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.resume) AC.resume();
      var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = alto ? 1046.5 : 880;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.012); g.gain.setValueAtTime(0.09, t + 0.07); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.18);
    } catch (e) {}
  }
  /* (7-nov-2026, 16:07, Iago) «Quiero que la previa sea con sonido de piano, de calidad»: el mismo piano de los dictados
     (soundfont-player · acoustic_grand_piano). Se carga al entrar en la previa (sin sonar); si no llega, el tono de siempre. */
  var PIANO = null, PIANO_P = null, COMP = null;
  /* (17:26, Iago) «el piano igual para todas las fases… muy bajo»: más ganancia y un compresor suave delante para que no sature */
  function salidaPiano() {
    if (COMP) return COMP;
    try { COMP = AC.createDynamicsCompressor(); COMP.threshold.value = -14; COMP.knee.value = 10; COMP.ratio.value = 4; COMP.attack.value = 0.004; COMP.release.value = 0.25;
      var g = AC.createGain(); g.gain.value = 1.5; COMP.connect(g); g.connect(AC.destination); } catch (e) { COMP = AC.destination; }
    return COMP;
  }
  function piano() {
    if (PIANO_P) return PIANO_P;
    PIANO_P = new Promise(function (ok) {
      try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return ok(null); }
      var va = function () { try { window.Soundfont.instrument(AC, 'acoustic_grand_piano', { gain: 10, destination: salidaPiano() }).then(function (i) { PIANO = i; ok(i); }, function () { ok(null); }); } catch (e) { ok(null); } };
      if (window.Soundfont) return va();
      var sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/soundfont-player@0.12.0/dist/soundfont-player.min.js';
      sc.onload = va; sc.onerror = function () { ok(null); }; document.head.appendChild(sc);
      setTimeout(function () { ok(PIANO); }, 12000);
    });
    return PIANO_P;
  }
  function nota(midi, dur, vol) {
    if (PIANO && AC) { try { if (AC.resume) AC.resume(); PIANO.play(midi, AC.currentTime + 0.03, { duration: Math.max(0.2, dur), release: 0.08, gain: (vol || 0.3) / 0.3 }); return; } catch (e) {} }
    tono(midi, dur, vol);
  }
  /* (7-nov, 11:11, Iago) «incluso con soniditos»: ruido filtrado para las cartas (mezcla y reparto) */
  var RUIDO = null;
  function ruido(cuando, dur, frec, vol, q) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.resume) AC.resume();
      if (!RUIDO) { RUIDO = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); var d = RUIDO.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      var t = AC.currentTime + (cuando || 0), src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
      src.buffer = RUIDO; f.type = 'bandpass'; f.frequency.value = frec; f.Q.value = q || 1.2;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
    } catch (e) {}
  }
  /* (7-nov-2026, 16:33, Iago) «los soniditos… cógelos de Splice»: sonidos de su librería de Splice (piel/examenes/sonidos/);
     si alguno no carga, el sonido sintetizado de antes. */
  var BASE_SFX = (function () { try { var c = document.currentScript && document.currentScript.src; if (c) return c.replace(/[^\/]*(\?.*)?$/, '') + 'sonidos/'; } catch (e) {} return 'https://ge.lmathome.es/piel/examenes/sonidos/'; })();
  var SFX = {}, SFX_P = null;
  function cargaSfx() {
    if (SFX_P) return SFX_P;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return Promise.resolve(); }
    SFX_P = Promise.all(['mezcla', 'corte', 'reparto', 'tic', 'inicio', 'fin', 'revela'].map(function (n) {
      return fetch(BASE_SFX + n + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function (b) { return new Promise(function (ok) { AC.decodeAudioData(b, function (buf) { SFX[n] = buf; ok(); }, function () { ok(); }); }); })
        .catch(function () {});
    }));
    return SFX_P;
  }
  function sfx(n, vol, rate) {
    var b = SFX[n]; if (!b || !AC) return false;
    try { if (AC.resume) AC.resume(); var src = AC.createBufferSource(), g = AC.createGain(); src.buffer = b; if (rate) src.playbackRate.value = rate;
      g.gain.value = vol == null ? 0.8 : vol; src.connect(g); g.connect(AC.destination); src.start(); return true; } catch (e) { return false; }
  }
  function sonMezcla() { if (sfx('mezcla', 0.05, 0.94 + Math.random() * 0.12)) return; for (var i = 0; i < 26; i++) ruido(i * 0.013 + Math.random() * 0.004, 0.025, 2500 + Math.random() * 2500, 0.22, 2); }   /* trrrr de las cartas */
  function sonCorte() { if (sfx('corte', 0.05)) return; ruido(0, 0.12, 1200, 0.18, 0.8); }
  function sonReparto() { if (sfx('reparto', 0.045, 0.95 + Math.random() * 0.15)) return; ruido(0, 0.09, 3500, 0.16, 0.7); }   /* fsst de una carta al caer */
  function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ---------- Supabase ---------- */
  function rpc(fn, args) {
    return fetch(S.sb + '/rest/v1/rpc/' + fn, { method: 'POST', cache: 'no-store',
      headers: { apikey: S.anon, Authorization: 'Bearer ' + S.anon, 'Content-Type': 'application/json' }, body: JSON.stringify(args) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function nombres(lista) {   /* nombre; con la inicial del apellido si dos se llaman igual */
    var c = {}; lista.forEach(function (a) { c[a.nombre] = (c[a.nombre] || 0) + 1; });
    lista.forEach(function (a) { a.ver = a.nombre + (c[a.nombre] > 1 && a.apellidos ? ' ' + String(a.apellidos).trim().charAt(0) + '.' : ''); });
    var c2 = {}; lista.forEach(function (a) { c2[a.ver] = (c2[a.ver] || 0) + 1; });
    lista.forEach(function (a) { if (c2[a.ver] > 1 && a.apellidos) a.ver = a.nombre + ' ' + String(a.apellidos).trim().split(/\s+/)[0]; });
  }

  /* ---------- pantalla ---------- */
  function abrir(o) {
    cerrar(); css(); cargaSfx();
    S = { ensayo: !!o.ensayo, d: o.datos, grupos: o.grupos || [o.grupo], grupo: (o.grupos || [o.grupo])[0], trim: o.trim || '1T', sb: o.sb, anon: o.anon, cuenta: o.cuenta, prop: 0, alumnos: [], orden: null, fase: 'sorteo', id: 0, llamando: -1 };
    var d = S.d, gp = d.grado === 'GP';
    var sinAB = d.materia === 'entonacion'; S.sinAB = sinAB;   /* la entonación de GE es una sola lección: solo orden */
    var iv = d.materia === 'intervalia'; S.iv = iv;   /* (8-nov-2026) Intervalia PRO de examen (GP): sorteo A/B en azul y el ejercicio a pantalla completa */
    var raiz = el('div'); raiz.id = 'lm-exr'; if (sinAB || iv) raiz.style.setProperty('--acc', '#5b9dff'); if (iv) raiz.className = 'iv'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true');
    raiz.innerHTML =
      '<div class="cab"><div class="lm">LM<i>at home</i><small>' + (gp ? 'GRADO PROFESIONAL' : 'GRADO ELEMENTAL') + '</small></div>' +
      '<div class="tit"><b>' + (d.materia === 'entonacion' ? 'ENTON<span>ACIÓN</span>' : iv ? 'INTERVALIA <span>PRO</span>' : gp ? 'RITMO <span>ENTONADO</span>' : 'RITMO') + '</b><div>EXAMEN · ' + ({ '1T': '1.ER', '2T': '2.º', '3T': '3.ER' }[S.trim] || S.trim) + ' TRIMESTRE · <span class="g"></span></div></div>' +
      '<div class="der"><button class="x" title="Cerrar (Esc)">✕</button></div></div>' +
      '<div class="cuerpo"><div class="esq">' + (iv ? '<div class="iv-barra"><span class="iv-n"></span><span class="iv-ab"></span><b class="iv-quien"></b><span class="iv-sig2"></span><button class="iv-sig">Siguiente →</button><button class="iv-lista" title="Volver al sorteo">☰</button></div>' : '') + '<div class="props"></div><div class="lienzo"></div>' +
      '<div class="velo"></div><div class="rmini"></div></div>' +
      '<div class="pan"><div class="lista"><div class="grp"></div><h3>' + (sinAB ? 'ORDEN · SORTEO' : 'SORTEO A / B') + '</h3><ol></ol>' +
      '<div class="bts"><button class="go b-sor">SORTEAR</button><button class="b-est">' + (iv ? 'EMPEZAR' : 'Iniciar estudio') + '</button></div>' +
      '<div class="bts sig"><button class="b-sig">Siguiente alumno →</button></div><div class="res"></div></div>' +
      '<div class="reloj"><span>ESTUDIO</span><b>5:00</b><button class="b-fin">Terminar ya</button></div></div></div>';
    document.body.appendChild(raiz); S.raiz = raiz; document.documentElement.classList.add('lm-exr-on');
    raiz.querySelector('.x').onclick = cerrar;
    raiz.querySelector('.b-sor').onclick = sortear;
    /* (3-dic-2026) aviso discreto de la referencia tonal del estudio (para saber antes de empezar qué tonalidad sonará) */
    if (gp && !iv) { try { var rti = refTonal(d), li = raiz.querySelector('.lista'); if (li) li.appendChild(el('div', 'rt-info', rti ? '♪ Referencia tonal a los 2:30 · ' + esc(rti.nombre) : 'Sin referencia tonal: el material no trae la tonalidad')); } catch (e) {} }
    raiz.querySelector('.b-est').onclick = iv ? empezarIv : estudio;
    if (iv) { raiz.querySelector('.iv-sig').onclick = siguiente; raiz.querySelector('.iv-lista').onclick = function () { S.raiz.classList.remove('llamando'); S.llamando = -1; pintaLista(); res('Pulsa EMPEZAR para seguir desde el primero'); }; }
    raiz.querySelector('.b-sig').onclick = siguiente;
    raiz.querySelector('.b-fin').onclick = function () { S.finYa = true; };
    document.addEventListener('keydown', teclas, true);
    pintaProps(); pintaEsquema(); cargar();
  }
  /* (7-nov-2026, Iago) solo la columna del grupo activo (el de la clase de ahora); selector para el otro */
  function pintaGrupos() {
    var c = S.raiz.querySelector('.grp'); c.innerHTML = '';
    S.raiz.querySelector('.tit .g').textContent = S.grupo;
    if (S.grupos.length < 2) return;
    S.grupos.forEach(function (g) { var b = el('button', g === S.grupo ? 'on' : '', esc(g)); b.onclick = function () { if (g === S.grupo) return; S.id++; S.grupo = g; S.llamando = -1; S.raiz.classList.remove('llamando', 'estudiando'); cargar(); }; c.appendChild(b); });
  }
  function cargar() {
    var raiz = S.raiz, d = S.d, id = S.id; pintaGrupos(); S.alumnos = []; S.orden = []; pintaLista();
    raiz.querySelector('.b-sor').textContent = 'SORTEAR'; raiz.querySelector('.b-sor').disabled = false; raiz.querySelector('.b-est').disabled = false;
    res('Cargando el grupo…');
    rpc('suite_sorteo_examen_lista', { p_cuenta_id: S.cuenta, p_grupo: S.grupo, p_materia: d.materia }).then(function (r) {
      if (!S || id !== S.id) return;
      if (!r || !r.ok) { res('No se ha podido cargar el grupo (' + ((r && r.error) || 'error') + ').'); return; }
      S.alumnos = r.alumnos || []; nombres(S.alumnos);
      if (r.sorteo && r.sorteo.filas && r.sorteo.filas.length) {
        var por = {}; S.alumnos.forEach(function (a) { por[a.id] = a; });
        S.orden = r.sorteo.filas.map(function (f) { var a = por[f.id] || { id: f.id, nombre: f.nombre, ver: f.nombre }; return { a: a, ab: f.modelo }; });
        S.alumnos.forEach(function (a) { if (!S.orden.some(function (x) { return x.a.id === a.id; })) S.orden.push({ a: a, ab: null }); });
        pintaLista(); res('Sorteo ya hecho · ' + new Date(r.sorteo.creado_en).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'numeric' }));
        raiz.querySelector('.b-sor').textContent = 'REPETIR SORTEO';
      } else { S.orden = S.alumnos.map(function (a) { return { a: a, ab: null }; }); pintaLista(); res(S.alumnos.length + ' alumnos · sin sortear'); }
    }).catch(function () { res('Sin conexión con la base de datos.'); });
  }
  function cerrar() {
    if (!S) return; S.id++; document.removeEventListener('keydown', teclas, true);
    if (S.raiz && S.raiz.parentNode) S.raiz.parentNode.removeChild(S.raiz); S = null; document.documentElement.classList.remove('lm-exr-on');
  }
  function teclas(e) {
    if (e.key === 'Escape' && S) { e.preventDefault(); e.stopPropagation(); cerrar(); return; }
    if (S && S.iv && S.llamando >= 0 && (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); siguiente(); return; }
    if (S && S.iv && S.llamando > 0 && (e.key === 'ArrowLeft' || e.key === 'PageUp')) { e.preventDefault(); e.stopPropagation(); S.llamando--; pintaLista(); return; }
    if (S && S.pv) {   /* previa interactiva: espacio = ▶ · → / AvPág = siguiente · ← / RePág = anterior (el mando del aula) */
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); S.pv.play(); }
      else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); e.stopPropagation(); S.pv.sig(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); e.stopPropagation(); S.pv.ant(); }
    }
  }
  function res(t) { if (S) S.raiz.querySelector('.res').textContent = t; }
  function pintaProps() {
    var c = S.raiz.querySelector('.props'), ps = S.d.propuestas;
    if (ps.length < 2) { c.style.display = 'none'; return; }
    c.innerHTML = ''; ps.forEach(function (p, i) { var b = el('button', i === S.prop ? 'on' : '', esc(p.nombre)); b.onclick = function () { S.prop = i; pintaProps(); pintaEsquema(); }; c.appendChild(b); });
  }
  function pintaEsquema() {
    if (S.iv) { pintaIv(); return; }
    var p = S.d.propuestas[S.prop], c = S.raiz.querySelector('.lienzo');
    if (p.img) c.innerHTML = '<div class="pila"><img class="i-esq" alt="" draggable="false" src="' + p.img + '">' + (p.partitura ? '<img class="i-par" alt="" draggable="false" style="opacity:0" src="' + p.partitura + '">' : '') + '</div>';
    else c.innerHTML = p.svg;
  }
  function pintaLista(flash) {
    if (S.iv) pintaIv();
    var ol = S.raiz.querySelector('ol'); ol.innerHTML = '';
    S.orden.forEach(function (x, i) {
      var li = el('li', (flash && flash[i] ? 'flash' : '') + (i === S.llamando ? ' ya' : '') + (S.llamando > i ? ' hecho' : ''),
        '<span><span class="n">' + (i + 1) + '</span>' + esc(x.a.ver || x.a.nombre) + '</span><span class="ab ' + (x.ab || '') + '">' + (x.ab || '') + '</span>');
      ol.appendChild(li);
    });
  }
  function baraja(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var armado = 0;
  function sortear() {
    var b = S.raiz.querySelector('.b-sor');
    if (!S.alumnos.length) return;
    if (S.orden.some(function (x) { return x.ab; }) && Date.now() - armado > 3000) {
      armado = Date.now(); b.textContent = '¿SEGURO? PULSA OTRA VEZ';
      setTimeout(function () { if (S && Date.now() - armado >= 3000) b.textContent = 'REPETIR SORTEO'; }, 3100); return;
    }
    armado = 0; var id = ++S.id; b.disabled = true; S.raiz.querySelector('.b-est').disabled = true; S.llamando = -1; S.raiz.classList.remove('llamando');
    res('Barajando…');
    var lista = S.alumnos.map(function (a) { return { a: a, ab: null }; });
    (async function () {
      /* (7-nov-2026, 11:10, Iago) «Prefiero que sea movimiento fluido… como un barajeo de nombres, como cuando las cartas se
         juntan… que se barajen y entremezclen.» 1) los nombres se juntan en un mazo, 2) se cortan y se entremezclan varias
         veces, 3) se reparten uno a uno a su sitio en el orden nuevo y les cae su letra. */
      var ol = S.raiz.querySelector('ol'), lis = [].slice.call(ol.children);
      var mazo = Math.max(0, ol.clientHeight / 2 - (lis[0] ? lis[0].offsetHeight / 2 : 0));
      var pon = function (li, x, y, r, t) { li.style.transition = t ? 'transform ' + t + 's cubic-bezier(.45,.05,.25,1)' : 'none'; li.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg)'; };
      var rnd = function (a) { return (Math.random() * 2 - 1) * a; };
      lis.forEach(function (li, k) { li.style.position = 'relative'; li.style.zIndex = String(k + 1); pon(li, 0, mazo - li.offsetTop, rnd(3), 0.55 + k * 0.02); });
      for (var z = 0; z < lis.length; z++) ruido(0.25 + z * 0.03, 0.06, 1800, 0.03, 1);   /* se juntan */
      await espera(750); if (id !== S.id) return;
      res('Barajando…');
      for (var v = 0; v < 4; v++) {                       /* corte y mezcla, como unas cartas */
        lis.forEach(function (li, k) { var izq = Math.random() < 0.5; pon(li, (izq ? -1 : 1) * (70 + Math.random() * 40), mazo - li.offsetTop + rnd(10), (izq ? -1 : 1) * (4 + Math.random() * 5), 0.32); });
        sonCorte(); await espera(360); if (id !== S.id) return;
        baraja(lis).forEach(function (li, k) { li.style.zIndex = String(k + 1); pon(li, rnd(6), mazo - li.offsetTop + rnd(3), rnd(3), 0.3); });
        sonMezcla();
        await espera(380); if (id !== S.id) return;
      }
      lista = baraja(lista); S.orden = lista;
      pintaLista();                                        /* el orden nuevo, pero aún todos en el mazo */
      lis = [].slice.call(ol.children);
      lis.forEach(function (li, k) { li.style.position = 'relative'; li.style.zIndex = String(100 - k); pon(li, rnd(6), mazo - li.offsetTop, rnd(3), 0); });
      void ol.offsetHeight; await espera(120);
      res(S.sinAB ? 'Repartiendo el orden…' : 'Repartiendo A / B…');
      for (var i = 0; i < lista.length; i++) {           /* se reparten uno a uno a su sitio y les cae la letra */
        if (id !== S.id) return;
        pon(lis[i], 0, 0, 0, 0.42); sonReparto();
        (function (li, x, k) { setTimeout(function () {
          x.ab = S.sinAB ? null : (k % 2 ? 'B' : 'A'); tono(S.sinAB ? 72 + (k % 5) : (k % 2 ? 76 : 72), 0.16, 0.1); var ab = li.querySelector('.ab'); if (ab) { ab.className = 'ab ' + x.ab; ab.textContent = x.ab; }
        }, 380); })(lis[i], lista[i], i);
        await espera(300);
      }
      await espera(500); if (id !== S.id) return;
      pintaLista();
      if (S.ensayo) { res('ENSAYO · este sorteo no se guarda (quita ?lmensayo de la dirección para el de verdad)'); b.disabled = false; b.textContent = 'REPETIR SORTEO'; S.raiz.querySelector('.b-est').disabled = false; return; }
      res('Guardando…');
      try {
        var r = await rpc('suite_sorteo_examen_guardar', { p_cuenta_id: S.cuenta, p_trimestre: S.trim, p_materia: S.d.materia, p_grupo: S.grupo, p_orden: lista.map(function (x) { return x.a.id; }) });
        if (!S || id !== S.id) return;
        if (!r || !r.ok) throw new Error((r && r.error) || 'error');
        var nA = Math.ceil(lista.length / 2);
        res(S.sinAB ? lista.length + ' alumnos · orden guardado: así saldrán en la app de corrección ✓' : 'A: ' + nA + ' · B: ' + (lista.length - nA) + ' · guardado: así saldrán en la app de corrección ✓');
      } catch (e) { if (S && id === S.id) res('⚠ No se ha guardado (' + e.message + '). Vuelve a sortear.'); }
      if (!S || id !== S.id) return;
      b.disabled = false; b.textContent = 'REPETIR SORTEO'; S.raiz.querySelector('.b-est').disabled = false;
    })();
  }

  /* ---------- previa / calentamiento → («da la vuelta a la hoja») → 5 minutos → vuelve el orden ----------
     (7-nov-2026, Iago) Entonación GE: «cuando le dé a iniciar estudio… se toquen los grados tonales… la escala, el arpegio,
     incluso por intervalos… la nota más aguda y la más grave… intervalos marcados (cuartas y quintas)… recuerda los matices,
     y después ya se revela la partitura y aparece la cuenta atrás… después de esos 5 minutos se desvanece la melodía, vuelve a
     quedar la estructura vacía y de nuevo aparece el orden del sorteo». */
  function etapas() { var d = S.d; return d.previas || (d.previa ? [{ titulo: d.previa.titulo, sub: 'Escala y arpegio · canta con el piano', svg: d.previa.svg, notas: d.previa.notas }] : []); }
  /* (7-nov-2026, 14:57, Iago) «Que esta secuencia no sea un vídeo, sino interactiva: yo en pantalla le voy a dar a play a cada una
     de las cosas… y un botón siguiente.» Al entrar suenan los acordes; antes de la escala, el arpegio y los intervalos, un 3-2-1
     en azul «para que los alumnos canten»; cada salto, en su compás con doble barra y con su ▶. La última etapa lleva
     «Iniciar estudio» (5:05: los 5 primeros segundos son para que se revele todo). */
  /* (7-nov-2026, 16:13, Iago) «súbele como 10 bpm a la velocidad del 3-2-1, pero que esa sea la velocidad de la negra»:
     3-2-1 a 70 por minuto y la negra de la previa a ese mismo pulso (blancas = 2 pulsos; final de grupo = nota + silencio de negra). */
  var PULSO = 60 / 80;   /* (18:33, Iago) «un poquito más rápido… que el 3-2-1 ya sea un poquito más rápido»: de 70 a 80 */
  function aPulso(et, notas) {
    var base = Math.min.apply(null, notas.map(function (n) { return n.dur; }).concat([9]));
    var uni = (notas.some(function (n) { return n.midis; }) || /extremos/i.test(et.titulo || '')) ? 2 : 1;
    return notas.map(function (n) { var k = Math.max(1, Math.round(n.dur / base)); return { id: n.id, g: n.g, midi: n.midi, midis: n.midis, dur: k * uni * PULSO }; });
  }
  function previaInteractiva(vivo) {
    var velo = S.raiz.querySelector('.velo'), ET = etapas(), i = 0, tok = 0;
    return new Promise(function (fin) {
      function marca(n, on) {
        var g = velo.querySelector('#vf-' + n.id); if (!g) return;
        var c = on ? getComputedStyle(S.raiz).getPropertyValue('--acc') : '#0b1320';
        g.querySelectorAll('path,rect').forEach(function (x) { x.style.fill = on ? c : ''; x.style.stroke = on ? c : ''; });
      }
      async function suena(notas, t, boton) {
        if (boton) boton.classList.add('son');
        /* (19:06, Iago) «el primero de los acordes suena como sin ataque… deja unos milisegundos antes»: se despierta el audio y
           se espera un poco antes de la primera nota, para que el altavoz no se coma el ataque */
        try { if (AC && AC.state !== 'running') await AC.resume(); } catch (e) {}
        await espera(280); if (t !== tok || !vivo()) { if (boton) boton.classList.remove('son'); return; }
        for (var r = 0; r < notas.length; r++) {
          if (t !== tok || !vivo()) break;
          var n = notas[r]; marca(n, true);
          /* (16:12, Iago) «los acordes se solapan… no suenan blancas como tal»: cada figura dura lo suyo y se apaga antes de la siguiente */
          if (n.midis) n.midis.forEach(function (m) { nota(m, n.dur * 0.92, 0.3); }); else nota(n.midi, n.dur * 0.95, 0.3);
          await espera(n.dur * 1000); marca(n, false);
        }
        if (boton && t === tok) boton.classList.remove('son');
      }
      async function cuenta(t) {
        var c = el('div', 'c321'); velo.appendChild(c);
        for (var k = 3; k > 0; k--) { if (t !== tok || !vivo()) { c.remove(); return false; } c.innerHTML = '<b>' + k + '</b><span>preparados para cantar</span>'; bip(k === 1); await espera(PULSO * 1000); }
        c.remove(); return t === tok && vivo();
      }
      /* ▶ / ❚❚: si está sonando, para; si no, empieza */
      function alterna() { var b = velo.querySelector('.p-play'); if (b && b.classList.contains('son')) { tok++; velo.querySelectorAll('.son').forEach(function (x) { x.classList.remove('son'); }); var c = velo.querySelector('.c321'); if (c) c.remove(); } else play(null); }
      async function play(grupo) {
        var et = ET[i]; if (/extremos|matices/i.test(et.titulo || '')) return;
        var t = ++tok, notas = et.notas || []; if (!notas.length) return;
        if (!PIANO) { var bpl = velo.querySelector('.p-play'); if (bpl) bpl.classList.add('carga'); await piano(); if (bpl) bpl.classList.remove('carga'); if (t !== tok || !vivo()) return; }
        var btn = grupo == null ? velo.querySelector('.p-play') : velo.querySelector('.gbts [data-g="' + grupo + '"]');
        if (grupo != null) notas = notas.filter(function (n) { return n.g === grupo; }).map(function (n, k, a) { return { id: n.id, midi: n.midi, midis: n.midis, g: n.g, dur: k === a.length - 1 ? Math.max(n.dur, et.durG || 0.7) : (et.durG || n.dur) }; });
        if (btn) btn.classList.add('son');
        if (esTonica(et) && et._vid) { var vd = et._vid; try { vd.pause(); vd.currentTime = 0; } catch (e) {}
          if (et.cuenta && !(await cuenta(t))) { if (btn && t === tok) btn.classList.remove('son'); return; }
          vd.muted = true; try { await vd.play(); } catch (e) {}
          var tn = tonicaNotas(et), t0 = performance.now() - (vd.currentTime || 0) * 1000, acu = 0;
          (async function () { for (var r = 0; r < tn.length; r++) { var falta = t0 + acu * 1000 - performance.now(); if (falta > 0) await espera(falta);
            if (t !== tok || !vivo() || !vd.isConnected) return; nota(tn[r].midi, tn[r].dur * 0.95, 0.3); acu += tn[r].dur; } })();
          await new Promise(function (ok) { var iv = setInterval(function () { if (t !== tok || !vivo() || vd.ended || !vd.isConnected) { clearInterval(iv); ok(); } }, 80); });
          /* (10-nov-2026) cuántos fotogramas se pierden al verlo (si se pierden más del 3 %, aviso a Sentry para saber qué pasa en el aula) */
          try { var qv = vd.getVideoPlaybackQuality && vd.getVideoPlaybackQuality(); if (qv && qv.totalVideoFrames > 30) { var pq = qv.droppedVideoFrames / qv.totalVideoFrames;
            console.info('[previa] vídeo: ' + qv.droppedVideoFrames + ' de ' + qv.totalVideoFrames + ' fotogramas perdidos');
            if (pq > 0.03 && window.Sentry && Sentry.captureMessage) Sentry.captureMessage('Previa: vídeo de intervalos a tirones (' + Math.round(pq * 100) + ' % perdidos)', { level: 'warning', extra: { perdidos: qv.droppedVideoFrames, total: qv.totalVideoFrames, pantalla: screen.width + 'x' + screen.height, dpr: window.devicePixelRatio, nucleos: navigator.hardwareConcurrency, ua: navigator.userAgent } }); } } catch (e) {}
          if (t !== tok) { try { vd.pause(); vd.currentTime = 0; } catch (e) {} }
          if (btn && t === tok) btn.classList.remove('son'); return; }
        if (esTonica(et) && et._cinta && et._cinta.dentro) { mueve(et, 0); if (et.cuenta && !(await cuenta(t))) { if (btn && t === tok) btn.classList.remove('son'); return; } await suenaCinta(et, t, btn); return; }
        notas = aPulso(et, notas);
        if (et.cuenta && !(await cuenta(t))) { if (btn && t === tok) btn.classList.remove('son'); return; }
        await suena(notas, t, btn);
      }
      function pinta() {
        tok++; var et = ET[i], ult = i === ET.length - 1, gb = '';
        /* (16:26, Iago) extremos: «no hace falta reproductor… como aviso… minimalista: ámbito de la lección»;
           matices: «sigue la misma estética»; botón final «5 minutos» (los 5 s de cortesía no se anuncian) y no verde */
        var ambito = /extremos/i.test(et.titulo || ''), matices = /matices/i.test(et.titulo || '');
        if (ambito) et = { titulo: 'Ámbito de la lección', sub: '', svg: null, notas: [], _ambito: true, _ext: ET[i].notas || [] };
        if (matices) et = { titulo: 'Recuerda los matices', sub: '', notas: [], svg: '<div class="mtz">' + ((et.matices && et.matices.length) ? ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'].filter(function (m) { return et.matices.indexOf(m) >= 0; }) : ['p', 'mp', 'mf', 'f']).map(function (m) { return '<i>' + m + '</i>'; }).join('') + '<span class="cre"></span><span class="dim"></span></div>' };
        if (et.porGrupo && et.cajas) gb = '<div class="gbts">' + et.cajas.map(function (c, g) { return '<button data-g="' + g + '" title="Escuchar" aria-label="Escuchar" style="left:' + ((c.x0 + c.x1) / 2 * 100).toFixed(2) + '%"></button>'; }).join('') + '</div>';
        velo.innerHTML = '<h2>' + esc(et.titulo) + '</h2>' + (et.sub ? '<p>' + et.sub + '</p>' : '') +
          (et.svg ? '<div class="pv">' + et.svg + (et._ambito ? '' : gb) + '</div>' : '') +
          '<div class="pbts">' + ((et.notas || []).length ? '<button class="p-play" title="' + (et.porGrupo ? 'Todos' : 'Escuchar') + ' (espacio)" aria-label="Escuchar"></button>' : '') +
          '<button class="p-sig' + (ult ? ' fin' : '') + '">' + (ult ? (S.d.etiqueta || 'INICIAR ESTUDIO · ' + Math.round((S.d.estudio || ESTUDIO) / 60) + ' MIN') : 'Siguiente →') + '</button></div>' +
          '<div class="pasos">' + ET.map(function (x, k) { return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</div>';
        velo.classList.add('on');
        var bp = velo.querySelector('.p-play'); if (bp) bp.onclick = alterna;
        velo.querySelector('.p-sig').onclick = sig;
        velo.querySelectorAll('.gbts button').forEach(function (b) { b.onclick = function () { play(+b.getAttribute('data-g')); }; });
        /* (16:07, Iago) «no quiero que se reproduzca nada hasta que yo le dé al botón escuchar»: sin arranque automático */
        if (/saltos/i.test(et.titulo || '')) lineasSaltos(velo);
        if (et._ambito) ambitoTarjetas(et);
        if (esTonica(et)) cinta(et);
      }
      /* (16:15, Iago) «lo de quinta justa y cuarta justa… simplemente con una línea, como interválica: una línea que une el re con el la» */
      /* (16:25, Iago) «que cada intervalo tenga el numerito… y respeta los colores de Intervalia: azul oscuro las cuartas, azul clarito
         las quintas»; todos los saltos de la lección son ascendentes. Rótulo paralelo a la línea, como en el libro de Intervalia. */
      var COL_INT = { 5: ['#2355ce', '4J'], 6: ['#e0c93a', '4A'], 7: ['#5ac4f7', '5J'], 8: ['#8c33b6', '6m'], 9: ['#d796f8', '6M'], 10: ['#5a2d05', '7m'], 11: ['#c98a1e', '7M'], 12: ['#000000', '8J'] };   /* (7-nov tarde) la paleta entera de Intervalia, para las previas de clase */
      function lineasSaltos(v) {
        var svg = v.querySelector('.pv svg'); if (!svg) return; var et = ET[i];
        svg.querySelectorAll('text').forEach(function (t) { t.parentNode.removeChild(t); });
        var NS = 'http://www.w3.org/2000/svg';
        for (var g = 0; g < 12; g++) {
          var a = svg.querySelector('[id="vf-sal' + g + '_0"] .vf-notehead') || svg.querySelector('[id="vf-sal' + g + '_0"]');
          var b = svg.querySelector('[id="vf-sal' + g + '_1"] .vf-notehead') || svg.querySelector('[id="vf-sal' + g + '_1"]');
          if (!a || !b) continue;
          var ns = (et.notas || []).filter(function (n) { return n.g === g; }); var semi = ns.length > 1 ? Math.abs(ns[1].midi - ns[0].midi) : 0;
          var ci = COL_INT[semi] || ['#1d4ed8', ''];
          try { var A = a.getBBox(), B = b.getBBox(); var x1 = A.x + A.width + 3, y1 = A.y + A.height / 2, x2 = B.x - 3, y2 = B.y + B.height / 2;
            var l = document.createElementNS(NS, 'line'); l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
            l.setAttribute('stroke', ci[0]); l.setAttribute('stroke-width', '4.4'); l.setAttribute('stroke-opacity', '0.75'); l.setAttribute('stroke-linecap', 'butt'); svg.appendChild(l);
            if (ci[1]) { var ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = 9;
              var tx = mx + Math.sin(ang * Math.PI / 180) * d, ty = my - Math.cos(ang * Math.PI / 180) * d;
              var tt = document.createElementNS(NS, 'text'); tt.setAttribute('x', tx); tt.setAttribute('y', ty); tt.setAttribute('text-anchor', 'middle');
              tt.setAttribute('font-family', 'Times New Roman, Times, serif'); tt.setAttribute('font-size', '15'); tt.setAttribute('fill', '#000');
              tt.setAttribute('transform', 'rotate(' + ang.toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ')'); tt.textContent = ci[1]; svg.appendChild(tt); } } catch (e) {}
        }
      }
      /* (16:14, Iago) DESDE LA TÓNICA: «re negra, nota objetivo negra y re blanca… en pantalla solo un compás… que vaya deslizándose,
         para que puedas ir viendo el siguiente compás antes de que acabe el primero». Se dibuja aquí (no viene en el material cifrado). */
      function esTonica(et) { return /t[oó]nica/i.test(et.titulo || ''); }
      var KEYN = { 0: 'C', 7: 'G', 2: 'D', 9: 'A', 4: 'E', 11: 'B', 5: 'F', 10: 'Bb', 3: 'Eb', 8: 'Ab', 1: 'Db', 6: 'F#' };
      function nombre(midi, ton) {   /* grado de la escala mayor de la tónica → letra y alteración */
        var L = 'cdefgab', NAT = [0, 2, 4, 5, 7, 9, 11], k = KEYN[((ton % 12) + 12) % 12] || 'C';
        var li = L.indexOf(k[0].toLowerCase()), off = (((midi - ton) % 12) + 12) % 12, deg = [0, 2, 4, 5, 7, 9, 11].indexOf(off); if (deg < 0) deg = 0;
        var le = L[(li + deg) % 7], nat = NAT[L.indexOf(le)], pc = ((midi % 12) + 12) % 12, d = ((pc - nat + 18) % 12) - 6;
        var oct = Math.floor((midi - d) / 12) - 1; return le + (d > 0 ? '#'.repeat(d) : d < 0 ? 'b'.repeat(-d) : '') + '/' + oct;
      }
      function cargaVex() { return new Promise(function (ok) { if (window.Vex && window.Vex.Flow) return ok(true); var sc = document.createElement('script');
        sc.src = 'https://cdn.jsdelivr.net/npm/vexflow@4.2.3/build/cjs/vexflow.js'; sc.onload = function () { ok(!!(window.Vex && window.Vex.Flow)); }; sc.onerror = function () { ok(false); }; document.head.appendChild(sc); }); }
      function tonicaNotas(et) {
        var gr = {}; (et.notas || []).forEach(function (n) { (gr[n.g] = gr[n.g] || []).push(n); });
        var out = []; Object.keys(gr).map(Number).sort(function (a, b) { return a - b; }).forEach(function (g) { var a = gr[g];
          out.push({ id: 'tn' + g + '_0', g: g, midi: a[0].midi, k: a[0].k, dur: PULSO, f: 'q' }, { id: 'tn' + g + '_1', g: g, midi: a[a.length - 1].midi, k: a[a.length - 1].k, dur: PULSO, f: 'q' }, { id: 'tn' + g + '_2', g: g, midi: a[0].midi, k: a[0].k, dur: 2 * PULSO, f: 'h' }); });
        return out;
      }
      /* (16:24, Iago) «la música sea sin compás y que se vayan acercando, como en la fase 4 del quiz: una barra azul que esté quieta y
         las notas van sucediéndose… y que el tamaño sea el mismo del resto de apartados» */
      /* (7-nov 17:01, Iago) «lo de los intervalos… un vídeo que se carga… en la pantalla del aula no va a ir fluido»: la cinta
         se graba como vídeo (con el piano dentro) en piel/examenes/videos/tonica-<midi>.webm|mp4, se descarga ENTERO al entrar en la
         previa y se reproduce con el mismo ▶ tras el 3-2-1. Si no hay vídeo para esa tónica, la cinta animada de siempre. */
      function videoTonica(ton, nom) {
        if (S.vidT && S.vidT.ton === (nom || ton)) return S.vidT.p;
        var v = document.createElement('video'), ext = (v.canPlayType && v.canPlayType('video/mp4; codecs="avc1.640028"')) ? 'mp4' : 'webm';   /* (19:09) H.264 primero: lo decodifica la tarjeta gráfica y va más fluido en el ordenador del aula */
        var url = BASE_SFX.replace(/sonidos\/$/, 'videos/') + (nom || 'tonica-' + ton) + '.' + ext;
        var pr = fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return URL.createObjectURL(b); }).catch(function () { return null; });
        S.vidT = { ton: nom || ton, p: pr }; return pr;
      }
      function cinta(et) {
        var pv = velo.querySelector('.pv'); if (!pv) return; var notas = tonicaNotas(et); if (!notas.length) return;
        videoTonica(notas[0].midi, et.video).then(function (src) {
          if (ET[i] !== et) return;
          if (!src) return cintaViva(et);
          var v = document.createElement('video'); v.className = 'cinta-vid'; v.src = src; v.preload = 'auto'; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', '');
          pv.innerHTML = ''; pv.appendChild(v); et._vid = v;
        });
      }
      function cintaViva(et) {
        var pv = velo.querySelector('.pv'); if (!pv) return; var notas = tonicaNotas(et); if (!notas.length) return;
        var ton = notas[0].midi, U = 95, INI = 420, BARRA = 150;   /* (16:27, Iago) la barra azul justo tras la armadura, sin hueco blanco */ et._cinta = { notas: notas };
        cargaVex().then(function (ok) {
          if (!ok || ET[i] !== et) return; var VF = Vex.Flow;
          var beats = notas.reduce(function (a, q) { return a + (q.f === 'h' ? 2 : 1); }, 0), W = INI + beats * U + 600;
          var caja = el('div', 'cinta'), dentro = el('div', 'cinta-in'); caja.appendChild(dentro);
          var r = new VF.Renderer(dentro, VF.Renderer.Backends.SVG); r.resize(W, 150); var ctx = r.getContext();
          var st = new VF.Stave(0, 20, W); st.setBegBarType(VF.Barline.type.NONE); st.setEndBarType(VF.Barline.type.NONE); st.setContext(ctx).draw();
          var KS = et.ks || KEYN[((ton % 12) + 12) % 12] || 'C', KM = new VF.KeyManager(KS); var tcs = [], xs = [], tt = 0, x = INI;
          var sns = notas.map(function (q) { var kq = q.k || nombre(q.midi, ton), sn = new VF.StaveNote({ keys: [kq], clef: et.clef || 'treble', duration: q.f, auto_stem: true }); if (q.k) { try { var nm = kq.split('/')[0], rk = KM.selectNote(nm); if (rk.change) sn.addModifier(new VF.Accidental(nm.slice(1) || 'n'), 0); } catch (e) {} } sn.setAttribute('id', q.id); sn.setStave(st); sn.setContext(ctx);
            var tc = new VF.TickContext(); tc.addTickable(sn).preFormat().setX(x - st.getNoteStartX()); xs.push({ t: tt, x: x }); var b = (q.f === 'h' ? 2 : 1); tt += b; x += b * U; return sn; });
          xs.push({ t: tt, x: x });
          sns.forEach(function (sn) { try { sn.draw(); } catch (e) {} });
          var svg = dentro.querySelector('svg'); pv.innerHTML = ''; pv.appendChild(caja);
          var esc = (caja.clientWidth || 900) / 1000; svg.setAttribute('viewBox', '0 0 ' + W + ' 150'); svg.setAttribute('width', (W * esc).toFixed(1)); svg.setAttribute('height', (150 * esc).toFixed(1)); svg.style.width = (W * esc) + 'px'; svg.style.height = (150 * esc) + 'px';
          /* clave y armadura fijas a la izquierda */
          var fija = el('div', 'cinta-clave'); caja.appendChild(fija);
          var r2 = new VF.Renderer(fija, VF.Renderer.Backends.SVG); r2.resize(128, 150); var c2 = r2.getContext();
          var s2 = new VF.Stave(10, 20, 118); s2.addClef(et.clef || 'treble').addKeySignature(et.ks || KEYN[((ton % 12) + 12) % 12] || 'C'); s2.setEndBarType(VF.Barline.type.NONE); s2.setContext(c2).draw();
          fija.style.width = (128 * esc).toFixed(1) + 'px'; fija.style.overflow = 'hidden'; var sv2 = fija.querySelector('svg'); sv2.setAttribute('viewBox', '0 0 128 150'); sv2.setAttribute('width', (128 * esc).toFixed(1)); sv2.setAttribute('height', (150 * esc).toFixed(1)); sv2.style.width = (128 * esc) + 'px'; sv2.style.height = (150 * esc) + 'px';
          var barra = el('div', 'barra'); barra.style.left = (BARRA * esc) + 'px'; barra.style.top = (8 + (st.getYForLine(0) - 14) * esc) + 'px'; barra.style.height = ((st.getYForLine(4) - st.getYForLine(0) + 28) * esc) + 'px'; caja.appendChild(barra);
          /* (19:09, Iago) «algún cartelito que vaya diciendo el intervalo que estamos a punto de cantar… segunda mayor, tercera
             mayor…»: encima del pentagrama, junto a la barra azul, desde que suena el primer re del grupo */
          /* (9-nov-2026, Iago en el aula) «en vez de letrerito, una línea tipo Intervalia entre los intervalos: el ancho, la opacidad y el
             color exactos de Intervalia; y encima de la línea, en letra negra, el número y la letra»: líneas como drawIntervalLines de
             Intervalia (grosor 4, opacas, punta redonda, 18 de margen a cada cabeza, inclinación mínima 5) de la tónica a la nota y de
             vuelta, y «3M»… encima de la primera, paralelo a ella. Sin cartel. */
          try { lineasIntervalia(svg, sns, notas, ton); } catch (e) {}
          var cart = null;
          et._cinta.cart = cart; et._cinta.ints = []; for (var gq = 0; gq + 1 < notas.length; gq += 3) et._cinta.ints.push(nomIntervalo({ k: notas[gq].k || nombre(notas[gq].midi, ton), midi: notas[gq].midi }, { k: notas[gq + 1].k || nombre(notas[gq + 1].midi, ton), midi: notas[gq + 1].midi }));
          et._cinta.esc = esc; et._cinta.dentro = dentro; et._cinta.xs = xs; et._cinta.barra = BARRA; mueve(et, 0);
          window.__cintaFrame = function (b) {   /* para grabar el vídeo: posición y nota encendida en el pulso b */
            mueve(et, b); var acu = 0; notas.forEach(function (q) { var d = q.f === 'h' ? 2 : 1; marca(q, b >= acu && b < acu + d); acu += d; });
          };
        });
      }
      /* (19:10, Iago) ÁMBITO: «dos tarjetas, una con el título nota grave, otra nota aguda… separadas, como dos cuadrados… dentro
         de cada tarjeta la clave de sol, la armadura y la nota, como una negra sin plica… y con play cada una de ellas» */
      function ambitoTarjetas(et) {
        var tE = null; ET.forEach(function (e) { if (esTonica(e)) tE = e; });
        var ton = tE && tE.notas && tE.notas[0] ? tE.notas[0].midi : 62, ks = (tE && tE.ks) || KEYN[((ton % 12) + 12) % 12] || 'C', clef = (tE && tE.clef) || 'treble';
        var ns = (et._ext || []).slice(0, 2); if (ns.length < 2) return;
        var caja = el('div', 'amb'); velo.insertBefore(caja, velo.querySelector('.pbts'));
        ns.forEach(function (n, j) {
          var c = el('div', 'amb-c'); c.innerHTML = '<b>' + (j ? 'Nota aguda' : 'Nota grave') + '</b><div class="amb-s"></div><button class="amb-p" title="Escuchar" aria-label="Escuchar"></button>';
          caja.appendChild(c);
          c.querySelector('.amb-p').onclick = function () { var b = this; if (!PIANO) piano(); b.classList.add('son'); nota(n.midi, 1.4, 0.3); setTimeout(function () { b.classList.remove('son'); }, 1400); };
        });
        cargaVex().then(function (ok) {
          if (!ok || !ET[i] || !/extremos/i.test(ET[i].titulo || '')) return; var VF = Vex.Flow;
          caja.querySelectorAll('.amb-s').forEach(function (h, j) {
            var n = ns[j], k = n.k || nombre(n.midi, ton), W = 230, H = 140;
            var r = new VF.Renderer(h, VF.Renderer.Backends.SVG); r.resize(W, H); var cx = r.getContext();
            var st = new VF.Stave(6, 22, W - 12); st.addClef(clef).addKeySignature(ks); st.setEndBarType(VF.Barline.type.NONE); st.setContext(cx).draw();
            var sn = new VF.StaveNote({ keys: [k], duration: 'q', clef: clef, auto_stem: true });
            try { var nm = k.split('/')[0], rk = new VF.KeyManager(ks).selectNote(nm); if (rk.change) sn.addModifier(new VF.Accidental(nm.slice(1) || 'n'), 0); } catch (e) {}
            var v = new VF.Voice({ num_beats: 1, beat_value: 4 }).setMode(VF.Voice.Mode.SOFT); v.addTickables([sn]);
            new VF.Formatter().joinVoices([v]).format([v], W - st.getNoteStartX() - 30); v.draw(cx, st);
            var svg = h.querySelector('svg'); svg.querySelectorAll('.vf-stem').forEach(function (x) { x.parentNode.removeChild(x); });
            svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.removeAttribute('width'); svg.removeAttribute('height'); svg.style.width = '100%'; svg.style.height = 'auto';
          });
        });
      }
      var IV_COLOR = { '2m': '#a62c17', '2M': '#ed732e', '3m': '#2f6b1e', '3M': '#9ed649', '4J': '#2355ce', '4A': '#f3ec4e', '5D': '#f3ec4e', '5J': '#5ac4f7',
        '6m': '#8c33b6', '6M': '#d796f8', '7m': '#5a2d05', '7M': '#c98a1e', '8J': '#000000' };   /* los de Intervalia (INTERVAL_COLOR); 4A/5D = su TT */
      function codIntervalo(a, b) {
        var L = 'cdefgab', ka = (a.k || '').split('/'), kb = (b.k || '').split('/'); if (ka.length < 2 || kb.length < 2) return '';
        var num = Math.abs((+kb[1] * 7 + L.indexOf(kb[0][0])) - (+ka[1] * 7 + L.indexOf(ka[0][0]))) + 1, se = Math.abs(b.midi - a.midi);
        var BASE = { 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 8: 12 }, J = { 4: 1, 5: 1, 8: 1 }; if (!BASE[num]) return ''; var d = se - BASE[num];
        var q = J[num] ? ({ 0: 'J', 1: 'A', '-1': 'D' })[d] : ({ 0: 'M', '-1': 'm', 1: 'A', '-2': 'D' })[d]; return q ? num + q : '';
      }
      function lineasIntervalia(svg, sns, notas, ton) {
        var NS = 'http://www.w3.org/2000/svg', MARGIN = 18, MIN_TILT = 5;
        var pos = sns.map(function (sn) { var x; try { x = (sn.getNoteHeadBeginX() + sn.getNoteHeadEndX()) / 2; } catch (e) { x = sn.getAbsoluteX() + 6; } return { x: x, y: sn.getYs()[0] }; });
        function linea(i, j, txt, cod) {
          var A = { x: pos[i].x, y: pos[i].y }, B = { x: pos[j].x, y: pos[j].y }, color = IV_COLOR[cod] || '#999';
          if (Math.abs(B.y - A.y) < MIN_TILT) { var dir = notas[j].midi > notas[i].midi ? -1 : 1; A.y += dir * MIN_TILT / 2; B.y -= dir * MIN_TILT / 2; }
          var dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
          var l = document.createElementNS(NS, 'line');
          l.setAttribute('x1', A.x + ux * MARGIN); l.setAttribute('y1', A.y + uy * MARGIN); l.setAttribute('x2', B.x - ux * MARGIN); l.setAttribute('y2', B.y - uy * MARGIN);
          l.setAttribute('stroke', color); l.setAttribute('stroke-width', '4'); l.setAttribute('stroke-linecap', 'round'); l.setAttribute('class', 'ivline'); svg.appendChild(l);
          if (txt) {   /* el nombre, en negro, encima de la línea y paralelo a ella */
            var ang = Math.atan2(dy, dx) * 180 / Math.PI, mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, nx = uy, ny = -ux; if (ny > 0) { nx = -nx; ny = -ny; }
            var t = document.createElementNS(NS, 'text'); t.setAttribute('x', mx + nx * 9); t.setAttribute('y', my + ny * 9);
            t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-family', 'Helvetica Neue, Arial, sans-serif'); t.setAttribute('font-size', '15'); t.setAttribute('font-weight', '800');
            t.setAttribute('fill', '#0b1320'); t.setAttribute('stroke', 'none'); t.setAttribute('transform', 'rotate(' + ang.toFixed(1) + ' ' + (mx + nx * 9).toFixed(1) + ' ' + (my + ny * 9).toFixed(1) + ')'); t.textContent = txt; svg.appendChild(t);
          }
        }
        for (var g = 0; g + 1 < notas.length; g += 3) {
          var k1 = { k: notas[g].k || nombre(notas[g].midi, ton), midi: notas[g].midi }, k2 = { k: notas[g + 1].k || nombre(notas[g + 1].midi, ton), midi: notas[g + 1].midi };
          var cod = codIntervalo(k1, k2); linea(g, g + 1, cod, cod); if (g + 2 < notas.length) linea(g + 1, g + 2, '', cod);
        }
      }
      function nomIntervalo(a, b) {
        var L = 'cdefgab', ka = (a.k || '').split('/'), kb = (b.k || '').split('/');
        var num = (ka.length > 1 && kb.length > 1) ? ((+kb[1] * 7 + L.indexOf(kb[0][0])) - (+ka[1] * 7 + L.indexOf(ka[0][0])) + 1) : 0, se = b.midi - a.midi;
        var NOM = { 2: 'Segunda', 3: 'Tercera', 4: 'Cuarta', 5: 'Quinta', 6: 'Sexta', 7: 'Séptima', 8: 'Octava' };
        var BASE = { 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 8: 12 }, J = { 4: 1, 5: 1, 8: 1 };
        if (!NOM[num]) return ''; var d = se - BASE[num];
        var q = J[num] ? ({ 0: 'justa', 1: 'aumentada', '-1': 'disminuida' })[d] : ({ 0: 'mayor', '-1': 'menor', 1: 'aumentada', '-2': 'disminuida' })[d];
        return NOM[num] + ' ' + (q || '');
      }
      function mueve(et, beats) { var c = et._cinta; if (!c || !c.dentro || !c.xs) return; var xs = c.xs, k = 0;
        if (c.cart && c.ints) { var gi = Math.min(c.ints.length - 1, Math.max(0, Math.floor(beats / 4 + 1e-6))); if (c.cart.textContent !== c.ints[gi]) c.cart.textContent = c.ints[gi]; }
        while (k < xs.length - 2 && xs[k + 1].t <= beats) k++;
        var a = xs[k], b = xs[k + 1] || a, f = b.t > a.t ? Math.min(1, Math.max(0, (beats - a.t) / (b.t - a.t))) : 0, xu = a.x + (b.x - a.x) * f;
        c.dentro.style.transform = 'translateX(' + ((c.barra - xu - 16) * c.esc).toFixed(1) + 'px)'; }
      async function suenaCinta(et, t, boton) {
        var c = et._cinta; if (!c) return; var t0 = performance.now(), sigue = true;
        (function anima() { if (!sigue || t !== tok) return; mueve(et, (performance.now() - t0) / 1000 / PULSO); requestAnimationFrame(anima); })();
        var acum = 0;
        for (var r = 0; r < c.notas.length; r++) { if (t !== tok || !vivo()) { sigue = false; return; } var q = c.notas[r];
          var falta = t0 + acum * 1000 - performance.now(); if (falta > 0) await espera(falta); if (t !== tok || !vivo()) { sigue = false; return; }
          marca(q, true); nota(q.midi, q.dur * 0.95, 0.3); (function (qq) { setTimeout(function () { marca(qq, false); }, qq.dur * 1000); })(q); acum += q.dur; }
        await espera(Math.max(0, t0 + acum * 1000 - performance.now())); sigue = false; if (boton && t === tok) boton.classList.remove('son');
      }
      function sig() { if (!vivo()) return; if (i < ET.length - 1) { i++; pinta(); } else { tok++; S.pv = null; velo.classList.remove('on'); velo.innerHTML = ''; fin(true); } }
      function ant() { if (i > 0) { i--; pinta(); } }
      S.pv = { play: alterna, sig: sig, ant: ant };
      piano();   /* se carga ya, en silencio */
      ET.forEach(function (e) { if (esTonica(e)) { var tn = tonicaNotas(e); if (tn.length) videoTonica(tn[0].midi, e.video); } });
      pinta();
    });
  }
  /* ---------- (3-dic-2026, Iago) REFERENCIA TONAL A MITAD DEL ESTUDIO (ritmo entonado GP) ----------
     «a los 2 minutos y medio… 15 segundos en el medio en el que suenen los acordes tonales, la escala, el arpegio… y luego cada
      30 segundos que toques la tónica, que dure 3 segundos… el tiempo de estudio se va a 5:15 con los 15 del medio… es como que el
      tiempo está congelado. Tiempo en pausa, y que lo ponga en pantalla, para que los alumnos no piensen que les estamos robando
      tiempo». Tónica (3 s) cuando quedan 2:00, 1:30, 1:00, 0:30 y 0:00, sin sumar tiempo. La tonalidad sale del propio material
      (la previa de escala y arpegio que ya trae); si no se encuentra, el estudio va como siempre (5:00 sin referencia). */
  var RT_PC = { 'do': 0, 're': 2, 'mi': 4, 'fa': 5, 'sol': 7, 'la': 9, 'si': 11, 'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11 };
  var RT_NOM = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  function rtLee(txt) {
    var s = String(txt || '').trim(), m, pc, alt, menor;
    if ((m = s.match(/(?:^|[^a-záéíóúñ])(do|re|mi|fa|sol|la|si)\s*(♯|♭|#|b|sostenido|bemol)?\s+(mayor|menor)/i))) { pc = RT_PC[m[1].toLowerCase()]; alt = m[2]; menor = /menor/i.test(m[3]); }
    else if ((m = s.match(/^([A-Ga-g])(b|#|♭|♯)?\s*(mayor|menor|major|minor|m)?$/))) { pc = RT_PC[m[1].toLowerCase()]; alt = m[2]; menor = /^(menor|minor|m)$/.test(m[3] || ''); }
    else if ((m = s.match(/(?:^|[^A-Za-z])([A-G])(b|#|♭|♯)?\s+(mayor|menor)/))) { pc = RT_PC[m[1].toLowerCase()]; alt = m[2]; menor = /menor/i.test(m[3]); }
    else return null;
    if (pc == null) return null;
    if (alt) pc = (pc + (/[#♯]|sostenido/i.test(alt) ? 1 : -1) + 12) % 12;
    return { pc: pc, menor: menor };
  }
  function refTonal(d) {
    if (!d || d.referencia === false || d.grado !== 'GP' || d.materia === 'intervalia' || d.materia === 'entonacion') return null;
    var pv = d.previa || null, notas = ((pv && pv.notas) || []).filter(function (n) { return n && isFinite(n.midi); });
    var mid = notas.map(function (n) { return +n.midi; }), k = null, P = (d.propuestas && d.propuestas[0]) || {};
    [pv && pv.titulo, d.tonalidad, d.tono, d.keysig, d.armadura, d.tonica, d.titulo, P.tonalidad, P.key, P.keysig].forEach(function (f) { if (!k && f) k = rtLee(f); });
    var t = null;
    if (k) for (var i = 0; i < mid.length; i++) if (((mid[i] % 12) + 12) % 12 === k.pc) { t = mid[i]; break; }
    if (t == null && mid.length) t = mid[0];
    if (t == null && k) t = 60 + k.pc;
    if (t == null) return null;
    if (!k) { var pcs = mid.map(function (x) { return ((x - t) % 12 + 12) % 12; }); k = { pc: ((t % 12) + 12) % 12, menor: pcs.indexOf(3) >= 0 && pcs.indexOf(4) < 0 }; }
    while (t > 72) t -= 12; while (t < 55) t += 12;
    return { t: t, menor: k.menor, nombre: RT_NOM[k.pc] + (k.menor ? ' menor' : ' mayor'), notas: mid.length ? notas : null, svg: (pv && pv.svg && mid.length) ? pv.svg : '' };
  }
  /* (3-dic-2026, 17:34, Iago) «el primer acorde no suena del todo porque mi altavoz Bluetooth tarda en activarse… un sonidito
     previo, un segundo antes, y también antes de cada tónica… con el pretexto de espabilar al Bluetooth»: toc-toc suave, sin altura */
  function rtDespierta() { ruido(0, 0.07, 2600, 0.22, 2); ruido(0.14, 0.07, 2000, 0.18, 2); }
  async function rtPausa(r, vivo) {
    var velo = S.raiz.querySelector('.velo'), reloj = S.raiz.querySelector('.reloj'), sp = reloj.querySelector('span'), mini = S.raiz.querySelector('.rmini');
    var corta = function () { return !vivo() || S.finYa; }, ini = Date.now();
    reloj.classList.add('rt'); sp.textContent = 'TIEMPO EN PAUSA'; mini.classList.add('rt');
    velo.innerHTML = '<h2>⏸ Tiempo en pausa</h2><p>Escucha la tonalidad · <b>' + esc(r.nombre) + '</b> · acordes, escala y arpegio</p>' +
      (r.svg ? '<div class="pv">' + r.svg + '</div>' : '') + '<p class="rt-pie">Luego el reloj sigue donde estaba · la tónica sonará cada 30 segundos</p>';
    velo.classList.add('on');
    if (!PIANO) await piano();
    try { if (AC && AC.state !== 'running') await AC.resume(); } catch (e) {}
    await espera(300); rtDespierta(); await espera(1000);   /* el toc-toc, un segundo antes del primer acorde */
    var t = r.t, tr = r.menor ? 3 : 4, sx = r.menor ? 8 : 9;
    var acordes = [[t - 12, t, t + tr, t + 7], [t - 7, t, t + 5, t + sx], [t - 5, t - 1, t + 2, t + 7], [t - 12, t, t + tr, t + 7]];
    for (var a = 0; a < acordes.length && !corta(); a++) { acordes[a].forEach(function (m) { nota(m, a === acordes.length - 1 ? 1.5 : 1.0, 0.3); }); await espera(a === acordes.length - 1 ? 1500 : 1050); }
    if (!corta()) await espera(400);
    var ns = r.notas, conId = !!ns;
    if (!ns) { var esc8 = r.menor ? [0, 2, 3, 5, 7, 8, 11, 12] : [0, 2, 4, 5, 7, 9, 11, 12], arp = [0, tr, 7, 12, 7, tr, 0];
      ns = esc8.concat(esc8.slice(0, 7).reverse()).map(function (x) { return { midi: t + x, g: 0 }; }).concat(arp.map(function (x) { return { midi: t + x, g: 1 }; })); }
    var paso = ns.length > 24 ? 0.34 : 0.42;
    for (var i = 0; i < ns.length && !corta(); i++) {
      var n = ns[i], ult = i === ns.length - 1, sg = ult || ns[i + 1].g == null || n.g == null, cambia = !ult && (sg ? (ns[i + 1].midi === n.midi || Math.abs(ns[i + 1].midi - n.midi) >= 7) : ns[i + 1].g !== n.g), dur = ult ? 1.2 : cambia ? paso + 0.35 : paso;
      var g = conId && n.id != null ? velo.querySelector('#vf-' + n.id) : null, acc = getComputedStyle(S.raiz).getPropertyValue('--acc') || '#22c55e';
      if (g) { g.style.fill = acc; g.querySelectorAll('path,rect').forEach(function (x) { x.style.fill = acc; x.style.stroke = acc; }); }
      nota(n.midi, (cambia ? paso : dur) * 0.95, 0.3); await espera(dur * 1000);
      if (g) { g.style.fill = ''; g.querySelectorAll('path,rect').forEach(function (x) { x.style.fill = ''; x.style.stroke = ''; }); }
    }
    if (!corta()) await espera(600);
    while (!corta() && Date.now() - ini < 15000) await espera(200);   /* «unos 15 segundos»: el reloj se va a 5:15 justos */
    velo.classList.remove('on'); velo.innerHTML = ''; reloj.classList.remove('rt'); sp.textContent = 'ESTUDIO'; mini.classList.remove('rt');
  }
  function estudio() {
    /* (7-nov-2026, 19:00, Iago) «en grado profesional simplemente estructura, sorteo y temporizador… puedes darle la vuelta a la
       hoja… Y ritmo elemental también»: el ritmo y el ritmo entonado, sin previa (la escala y el arpegio se quedan en el material,
       pero no se tocan). La previa es solo de entonación. */
    var id = ++S.id, velo = S.raiz.querySelector('.velo'), d = S.d, ET = d.materia === 'entonacion' ? etapas() : [];
    var vivo = function () { return S && id === S.id; };
    S.raiz.querySelector('.b-sor').disabled = true; S.raiz.querySelector('.b-est').disabled = true; S.raiz.classList.remove('llamando'); S.llamando = -1; pintaLista();
    (async function () {
      if (d.interactiva) { var okPv = await previaInteractiva(vivo); if (!okPv || !vivo()) return; ET = []; }
      if (ET.length) { await piano(); if (!vivo()) return; }   /* (16:07) la previa automática (ritmo entonado GP), con el piano */
      for (var e = 0; e < ET.length; e++) {
        var et = ET[e];
        velo.innerHTML = '<h2>' + esc(et.titulo) + '</h2>' + (et.sub ? '<p>' + et.sub + '</p>' : '') + (et.svg ? '<div class="pv">' + et.svg + '</div>' : '');
        velo.classList.add('on'); await espera(e === 0 ? 1500 : 900); if (!vivo()) return;
        var notas = et.notas || [];
        for (var r = 0; r < notas.length; r++) {
          if (!vivo()) return;
          var g = velo.querySelector('#vf-' + notas[r].id); if (g) { g.setAttribute('fill', 'var(--acc)'); g.setAttribute('stroke', 'var(--acc)'); g.style.fill = getComputedStyle(S.raiz).getPropertyValue('--acc'); }
          nota(notas[r].midi, Math.min(1.4, (notas[r].dur || 0.55) + 0.15)); await espera((notas[r].dur || 0.55) * 1000);
          if (g) { g.style.fill = ''; g.setAttribute('fill', '#0b1320'); g.setAttribute('stroke', '#0b1320'); }
        }
        await espera((et.espera || 0.5) * 1000); if (!vivo()) return;
      }
      if (d.vuelta !== false && !d.materia.match(/^entonacion$/)) {
        velo.classList.add('on');
        for (var s = VUELTA; s > 0; s--) {
          if (!vivo()) return;
          velo.innerHTML = '<h2>Ya puedes dar la vuelta a la hoja</h2><div class="grande">' + s + '</div><p>Empieza el estudio</p>';
          bip(s === 1); await espera(1000);
        }
      }
      velo.classList.remove('on'); velo.innerHTML = '';
      var par = S.raiz.querySelector('.i-par'), mini = S.raiz.querySelector('.rmini');
      sfx('revela', 0.12);   /* (19:11, Iago) «en el momento de revelar la lección… un sonidito como de revelar… bajito» (Splice: Magic Bells) */
      if (par) { S.raiz.classList.add('conpartitura'); par.style.opacity = '1'; } else S.raiz.classList.add('estudiando');
      S.finYa = false;
      var reloj = S.raiz.querySelector('.reloj'), b = reloj.querySelector('b'), fin = Date.now() + (d.estudio || ESTUDIO) * 1000;
      var cortesia = Math.max(0, (d.estudio || ESTUDIO) - 300), avisado = false, pausaDesde = 0; S.pausa = false;
      var RT = refTonal(d), rtHecha = false, rtTon = {}, rtPre = {}, RT_MITAD = Math.round(Math.min(300, d.estudio || ESTUDIO) / 2);   /* (3-dic-2026) referencia tonal */
      if (RT) piano();
      while (vivo()) {
        /* (17:02, Iago) pulsar el reloj lo PAUSA (y otra vez, sigue); ya no lo pone a cero */
        if (S.pausa) { if (!pausaDesde) { pausaDesde = Date.now(); reloj.classList.add('pausa'); mini.classList.add('pausa'); } await espera(200); continue; }
        if (pausaDesde) { fin += Date.now() - pausaDesde; pausaDesde = 0; }
        var q = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); if (S.finYa) q = 0;
        /* (17:02, Iago) el reloj empieza en 5:05 y se ven correr los 5 s de cortesía; al llegar a 5:00, «titi» */
        if (cortesia > 0) { if (q > 300) {} else if (!avisado) { avisado = true; if (!sfx('inicio', 0.9)) { tono(88, 0.12, 0.28); setTimeout(function () { tono(88, 0.14, 0.28); }, 170); } } }
        var txt = Math.floor(q / 60) + ':' + ('0' + (q % 60)).slice(-2), cl = q === 0 ? ' rojo' : q <= 60 ? ' ambar' : '';
        b.textContent = txt; reloj.className = 'reloj' + cl; mini.textContent = txt; mini.className = 'rmini' + cl;
        if (q === 0) break;
        /* (3-dic-2026) a los 2:30: tiempo en pausa con acordes, escala y arpegio (el reloj no corre); después, la tónica cada 30 s */
        if (RT && !rtHecha && !S.pausa && q <= RT_MITAD) { rtHecha = true; var t0 = Date.now(); await rtPausa(RT, vivo); if (!vivo()) return; fin += Date.now() - t0; continue; }
        if (RT && rtHecha) [RT_MITAD - 30, RT_MITAD - 60, RT_MITAD - 90, RT_MITAD - 120, 0].forEach(function (k) {
          if (k >= 0 && q <= k + 1 && q > k && !rtPre[k] && !S.finYa) { rtPre[k] = true; rtDespierta(); }   /* toc-toc 1 s antes de cada tónica */
          if (k > 0 && q <= k && !rtTon[k]) { rtTon[k] = true; if (q > k - 3) nota(RT.t, 3, 0.3); } });
        await espera(250);
      }
      if (!vivo()) return;
      if (RT && rtHecha && !S.finYa) nota(RT.t, 3, 0.3);   /* (3-dic-2026) y la tónica también al acabar (0:00) */
      if (!sfx('fin', 0.35)) { tono(72, 0.3, 0.12); setTimeout(function () { tono(67, 0.5, 0.12); }, 250); }   /* (9-nov-2026, Iago en el aula) «el sonido de cuando se acaba el tiempo de estudio es un poquito fuerte»: 0.8 → 0.35 */
      if (par) { par.style.opacity = '0'; await espera(1800); if (!vivo()) return; S.raiz.classList.remove('conpartitura'); }
      else await espera(1500);
      if (!vivo()) return;
      S.raiz.classList.remove('estudiando'); S.raiz.classList.add('llamando');
      S.llamando = 0; pintaLista(); res('Fin del estudio · llama a ' + (S.orden[0] ? (S.orden[0].a.ver || S.orden[0].a.nombre) : '—'));
      S.raiz.querySelector('.b-sor').disabled = false; S.raiz.querySelector('.b-est').disabled = false;
    })();
  }
  /* «Terminar ya» también con la partitura delante (pulsando el reloj pequeño) */
  document.addEventListener('click', function (e) {
    var t = e.target; if (!S || !t || !t.closest) return;
    if (t.closest('#lm-exr .rmini') || t.closest('#lm-exr .reloj b')) S.pausa = !S.pausa;
  }, true);
  /* ---------- (8-nov-2026, Iago) INTERVALIA PRO DE EXAMEN (GP, sesión 1) ----------
     «Intervalia PRO con su propio sorteo A/B en azul: al principio se ve el sorteo entero… luego… queda el alumno que empieza con
      su ejercicio (A) enmarcado en azul; pulso para pasar al siguiente y cambia a B». (16:34) «aunque el sorteo ocupe un lateral,
      luego el cambio de un alumno a otro que aparezca discretamente arriba, con el marco de la lección que le toque, para que se
      vea toda aprovechando el máximo tamaño posible de la pantalla». Sin estudio ni reloj: EMPEZAR → ejercicio a pantalla completa. */
  function pintaIv() {
    var c = S.raiz.querySelector('.lienzo'), x = S.llamando >= 0 ? S.orden[S.llamando] : null;
    var k = S.llamando < 0 ? 'ini' : x ? x.a.id + (x.ab || 'A') : 'fin'; if (S._ivk === k) return; S._ivk = k;
    var b = S.raiz.querySelector('.iv-barra');
    /* (9-nov-2026, Iago en el aula) «al principio, cuando es el sorteo, que aparezca en pantalla tanto A como B, para que lo vean;
       luego ya solo el que le toca a cada uno» */
    if (S.llamando < 0) { c.innerHTML = '<div class="iv-dos">' + ['A', 'B'].map(function (m) { return '<div class="iv-uno"><span class="iv-ab">' + m + '</span><img alt="Modelo ' + m + '" draggable="false" src="' + S.d.modelos[m] + '"></div>'; }).join('') + '</div>'; return; }
    if (!x) { c.innerHTML = '<div class="iv-ini"><b>Ya han pasado todos ✓</b></div>'; if (b) { b.querySelector('.iv-quien').textContent = 'Fin'; b.querySelector('.iv-ab').textContent = ''; b.querySelector('.iv-n').textContent = ''; b.querySelector('.iv-sig2').textContent = ''; } return; }
    var m = x.ab || 'A', sig = S.orden[S.llamando + 1];
    c.innerHTML = '<div class="iv-ej"><img alt="Modelo ' + m + '" draggable="false" src="' + S.d.modelos[m] + '"></div>';
    if (b) {
      b.querySelector('.iv-n').textContent = (S.llamando + 1) + '/' + S.orden.length;
      b.querySelector('.iv-ab').textContent = m;
      /* (9-nov-2026, Iago) «cuando ya están viendo un alumno… que aparezca el nombre completo, y después el siguiente nombre» */
      b.querySelector('.iv-quien').textContent = completo(x.a);
      b.querySelector('.iv-sig2').textContent = sig ? 'después: ' + completo(sig.a) : '';
    }
  }
  function completo(a) { return ((a.nombre || '') + ' ' + (a.apellidos || '')).replace(/\s+/g, ' ').trim() || a.ver || ''; }
  function empezarIv() {
    if (!S.orden.length) return;
    if (!S.orden.some(function (x) { return x.ab; })) { res('Primero haz el sorteo'); return; }
    S.llamando = 0; S.raiz.classList.add('llamando'); sfx('revela', 0.12); pintaLista();
    var x = S.orden[0]; res('Ahora: ' + (x.a.ver || x.a.nombre) + ' · modelo ' + (x.ab || 'A'));
  }
  function siguiente() {
    if (!S || S.llamando < 0) return;
    S.llamando = Math.min(S.orden.length, S.llamando + 1); pintaLista();
    var x = S.orden[S.llamando]; res(x ? 'Ahora: ' + (x.a.ver || x.a.nombre) + (x.ab ? ' · modelo ' + x.ab : '') : 'Ya han pasado todos ✓');
  }

  /* ---------- (7-nov-2026, 17:15, Iago) PREVIA DE CLASE ----------
     «Me mola esto de la previa para incluirlo también en mis clases regulares… sin hacer spoiler de qué lección del libro es…
      no hay que hacer sorteo… cuando le doy a iniciar estudio, sean 5 minutos y 30 segundos: los 30 primeros, “busca la lección
      número no sé qué”, y luego, durante 5 minutos, la cuenta atrás… y que aparezca ya en pantalla el editor viéndose la lección
      correspondiente como teníamos hasta ahora.» El portal llama a LMExamenRitmo.clase({ datos, leccion, abrirLeccion }). */
  function clase(o) {
    cerrar(); css(); cargaSfx();
    S = { d: o.datos, id: 0, clase: true, llamando: -1, alumnos: [], orden: [] };
    /* (8-nov-2026, Iago) «en un día normal de clase quiero que la interfaz tenga los botones PREVIA y ESTUDIO (lo que en el examen
       es sorteo y previa)»: nada arranca solo; PREVIA pone la previa y ESTUDIO va directo a «Lección N» (30 s) + 5:00. La lección
       no se dice hasta que empieza esa cuenta atrás. */
    o.datos.etiqueta = 'ESTUDIO · 5:30';
    var raiz = el('div'); raiz.id = 'lm-exr'; raiz.className = 'clase'; raiz.style.setProperty('--acc', '#5b9dff'); raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true');
    raiz.innerHTML = '<div class="cab"><div class="lm">LM<i>at home</i><small>GRADO ELEMENTAL</small></div>' +
      '<div class="tit"><b>ENTON<span>ACIÓN</span></b><div>LECCIÓN DE ENTONACIÓN ACTIVA</div></div>' +
      '<div class="der"><button class="x" title="Cerrar (Esc)">✕</button></div></div>' +
      '<div class="cuerpo"><div class="esq"><div class="velo on"><h2>Lección de entonación</h2><p>Primero la previa; luego, el estudio con la lección delante.</p></div></div>' +
      '<div class="pan pan-clase"><h3>CLASE</h3><div class="bts"><button class="go b-pre">PREVIA</button><button class="b-est">ESTUDIO</button></div><div class="res"></div></div></div>';
    document.body.appendChild(raiz); S.raiz = raiz; document.documentElement.classList.add('lm-exr-on'); raiz.querySelector('.x').onclick = cerrar;
    document.addEventListener('keydown', teclas, true);
    var bPre = raiz.querySelector('.b-pre'), bEst = raiz.querySelector('.b-est');
    async function estudioClase() {
      var id = ++S.id, vivo = function () { return S && id === S.id; };
      bPre.disabled = true; bEst.disabled = true;
      var velo = raiz.querySelector('.velo'); velo.classList.add('on');
      for (var s = 30; s > 0; s--) {
        if (!vivo()) return;
        velo.innerHTML = '<div class="lecc"><small>Busca en el libro</small><b>Lección ' + o.leccion + '</b><span>' + s + '</span></div>';   /* (19:09, Iago) «Lección, la que sea, en grande» */
        await espera(1000);
      }
      if (!vivo()) return;
      cerrar(); sfx('revela', 0.12);
      try { if (o.abrirLeccion) o.abrirLeccion(); } catch (e) {}
      relojFlotante(o.estudio || 300, resumenClase(o.datos.previas || []));
    }
    bPre.onclick = function () {
      var id = ++S.id, vivo = function () { return S && id === S.id; };
      bPre.textContent = 'REPETIR PREVIA';
      previaInteractiva(vivo).then(function (ok) { if (ok && vivo()) estudioClase(); });
    };
    bEst.onclick = estudioClase;
  }
  /* el reloj del estudio, flotando encima del editor de la lección: pulsar = pausa / sigue; al acabar, pulsar = quitar */
  /* (19:09, Iago) «que quede en la pantalla información que puede ser interesante, como los matices que hay en esa lección, como
     los intervalos, un resumen de las cosas»: tonalidad, ámbito, saltos y matices, junto al reloj */
  function resumenClase(P) {
    var ESP = { c: 'do', d: 're', e: 'mi', f: 'fa', g: 'sol', a: 'la', b: 'si' };
    var nom = function (k) { if (!k) return ''; var p = k.split('/'), l = p[0]; return ESP[l[0]] + l.slice(1).replace(/##/, '𝄪').replace(/#/, '♯').replace(/b/, '♭') + p[1]; };
    var r = { ton: '', amb: '', sal: [], mat: [] };
    P.forEach(function (e) {
      var t = e.titulo || '';
      if (/acorde/i.test(e.sub || '')) r.ton = t;
      if (/extremos/i.test(t) && e.notas && e.notas.length > 1) r.amb = nom(e.notas[0].k) + ' – ' + nom(e.notas[1].k);
      if (/saltos/i.test(t)) { var g = {}; (e.notas || []).forEach(function (n) { (g[n.g] = g[n.g] || []).push(n); });
        Object.keys(g).forEach(function (k) { var a = g[k]; if (a.length < 2) return; var d = a[1].midi - a[0].midi, se = Math.abs(d);
          var q = { 5: '4J', 6: '4A', 7: '5J', 8: '6m', 9: '6M', 10: '7m', 11: '7M', 12: '8J' }[se] || (se + 'st'); var x = q + (d > 0 ? '↑' : '↓'); if (r.sal.indexOf(x) < 0) r.sal.push(x); }); }
      if (/matices/i.test(t) && e.matices) r.mat = e.matices;
    });
    return r;
  }
  async function relojFlotante(seg, res) {
    var r = document.getElementById('lm-exr-reloj'); if (r) r.remove();
    r = el('div'); r.id = 'lm-exr-reloj'; document.body.appendChild(r);
    var caja = r; if (res && (res.ton || res.amb || res.sal.length || res.mat.length)) {
      caja = el('div'); caja.id = 'lm-exr-res';
      caja.innerHTML = (res.ton ? '<b>' + esc(res.ton) + '</b>' : '') + (res.amb ? '<p><i>Ámbito</i>' + esc(res.amb) + '</p>' : '') +
        (res.sal.length ? '<p><i>Saltos</i>' + res.sal.map(esc).join(' · ') + '</p>' : '') + (res.mat.length ? '<p><i>Matices</i><em>' + res.mat.map(esc).join(' · ') + '</em></p>' : '');
      document.body.appendChild(caja);
    }
    var fin = Date.now() + seg * 1000, pausa = false, pd = 0, acabado = false;
    r.onclick = function () { if (acabado) { r.remove(); if (caja !== r) caja.remove(); return; } pausa = !pausa; r.classList.toggle('pausa', pausa); };
    if (!sfx('inicio', 0.9)) { tono(88, 0.12, 0.28); setTimeout(function () { tono(88, 0.14, 0.28); }, 170); }
    while (r.isConnected) {
      if (!document.getElementById('lm-ento') && Date.now() > fin - seg * 1000 + 3000) { r.remove(); if (caja !== r) caja.remove(); return; }   /* se cerró la lección */
      if (acabado) { await espera(400); continue; }
      if (pausa) { if (!pd) pd = Date.now(); await espera(200); continue; }
      if (pd) { fin += Date.now() - pd; pd = 0; }
      var q = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
      r.textContent = Math.floor(q / 60) + ':' + ('0' + (q % 60)).slice(-2); r.className = q === 0 ? 'rojo' : q <= 60 ? 'ambar' : '';
      if (q === 0 && !acabado) { acabado = true; if (!sfx('fin', 0.35)) { tono(72, 0.3, 0.12); setTimeout(function () { tono(67, 0.5, 0.12); }, 250); } }   /* (9-nov-2026, Iago en el aula) «el sonido de cuando se acaba el tiempo de estudio es un poquito fuerte»: 0.8 → 0.35 */
      /* (10-nov-2026, Iago en el aula) «si salgo de ahí, que se vaya junto a la otra»: con el tiempo ya en 0:00 el bucle seguía
         terminando aquí y el reloj y la tarjeta de resumen se quedaban en pantalla al cerrar la lección. Ahora siguen vigilando:
         en cuanto se cierra la ventana de la lección, se van los dos. */
      await espera(acabado ? 400 : 250);
    }
  }

  window.LMExamenRitmo = { abrir: abrir, cerrar: cerrar, clase: clase, version: 22 };
})();
