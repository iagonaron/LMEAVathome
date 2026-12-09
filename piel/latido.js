/* (28-oct-2026, Iago) COMPAT94 · la pantalla del aula (Linux, Google Chrome 94, sin actualizaciones): SOLO en un Chrome antiguo al que le falte algo (:has, color-mix, dvh, @container, roundRect…) se carga piel/compat94.js, que lo añade sin tocar las apps. En un navegador al día (y en Safari o Firefox) esta línea no hace nada. ?compat94=forzar lo prueba en cualquiera; ?compat94=0 lo apaga en esa pestaña. Para quitarlo: borrar esta línea. */
(function(){try{if(window.__LM_COMPAT94__)return;var q=location.search||'',f=/[?&]compat94=forzar(&|$)/.test(q);if(/[?&]compat94=0(&|$)/.test(q))return;if(!f){if(!/Chrome\/\d/.test(navigator.userAgent||'')||!window.CSS||!CSS.supports)return;if(CSS.supports('selector(:has(a))')&&CSS.supports('color','color-mix(in srgb, red 50%, blue)')&&CSS.supports('height','1dvh')&&CSS.supports('container-type','inline-size')&&window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype.roundRect)return;}window.__LM_COMPAT94__=1;var s='https://ge.lmathome.es/piel/compat94.js?v=2026-10-28',y=document.currentScript,pon=function(){if(window.LMCompat94)return;var e=document.createElement('script');e.src=s;e.async=false;e.setAttribute('data-lm-c94','1');(document.head||document.documentElement).appendChild(e);};if(document.readyState==='loading'&&y&&!y.async&&!y.defer){try{document.write('<script src="'+s+'" data-lm-c94="1"><\/script>');}catch(x){pon();}document.addEventListener('DOMContentLoaded',pon);}else pon();}catch(x){}})();
/* (15-oct-2026, Iago) TRABAJO POR LIBRE · el «latido» de los subportales (piel/latido.js).
   Iago: «si un alumno entra en el portal y se pone a hacer ejercicios de Teoría at home, como compases o intervalos, o si
   utiliza Intervalia Pro o Intervalia at home… (y los portales interactivos, tipo Fonógrafo) me gustaría que me llegue
   como notificación… qué alumno, qué ejercicio por libre, por su cuenta, y cuánto tiempo estuvo… y si estuvo haciendo
   varios ejercicios dentro de Teoría at home, que me llegue como una sola notificación». Mínimo 2 minutos y solo el
   tiempo practicando de verdad.
   · En los PORTALES (ge. / gp.lmathome.es): deja la cuenta del alumno que ha entrado en una cookie de .lmathome.es
     (lm_cta_ge / lm_cta_gp) para que la lean sus subportales, que son otros dominios. Las cuentas de profesor, no.
   · En los SUBPORTALES: cuenta los segundos que el alumno practica de verdad (pestaña delante y algo tocado en los
     últimos 2 minutos, o un vídeo/audio sonando) y cada minuto manda un latido a Supabase (suite_actividad_ping) con el
     subportal y el ejercicio. Los latidos seguidos (sin pausas de más de 10 min) son UN rato; la campana del Diario
     enseña los de 2 minutos o más (suite_actividad_listar).
   · Nada si viene de una tarea (ficha, quiz o intro de una carta), del Diario (clase, proyector) o del Ojeador, ni en
     las apps de los deberes de cada semana (ritmo, entonación, dictados) ni en el Carrusel de clase.
   (12-nov-2026, Iago) «No me vale que un alumno simplemente entre en un ejercicio y deje la pantalla ahí… o que solo mueva el
   ratón (a lo mejor está comiéndose un bocadillo y dándole al ratón)»: un segundo cuenta SOLO si en el último minuto ha
   hecho algo de verdad Y en los últimos 2 minutos ha tocado al menos 2 cosas distintas: pulsar un botón, una tecla, un
   control, una casilla, el pentagrama o el teclado (svg/canvas), escribir, mover un deslizador… Pulsar en el fondo vacío,
   mover el ratón o la rueda no cuentan; un vídeo o audio sonando, sí (como antes). Y la portada y la pantalla de carga de
   los portales (portada, lugares, …-carga) no cuentan nunca. Para volver a como estaba: latido.js de antes (v=1).
   Lo carga lm-piel.js en todas sus apps; los portales temáticos (Fonógrafo, Acústica…) lo traen con su propia línea.
   Para quitarlo: borrar la carga en lm-piel.js (y esa línea de los temáticos); sin latidos, no hay avisos. */
(function () {
  'use strict';
  if (window.LMLatido) return;
  var host = location.hostname;
  if (!/(^|\.)lmathome\.es$/.test(host)) return;
  var yo = document.currentScript;
  var SB = 'https://woiptkyrxkbpnvioypit.supabase.co', ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndvaXB0a3lyeGticG52aW95cGl0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY0NzI2ODYsImV4cCI6MjA5MjA0ODY4Nn0.B2nKgj5rD0rkdLeMIrd9KgD8lUPWsBT4Y7aCtmnvbjA';
  var T = window.__LATIDO_T || { s: 1000, minuto: 60000, quieto: 60000, ventana: 120000 };   /* (el banco de pruebas acelera el reloj) */
  var q = {}; try { q = Object.fromEntries(new URLSearchParams(location.search)); } catch (e) {}
  var grado = (yo && yo.getAttribute('data-grado')) || (/(^|\.)gp\.lmathome\.es$/.test(host) ? 'gp' : 'ge');
  var ES_PORTAL = host === 'ge.lmathome.es' || host === 'gp.lmathome.es';
  var app = (yo && yo.getAttribute('data-app')) || '';
  if (!app || /^otra-/.test(app)) app = host.split('.')[0] + '-' + grado;   /* fonografo.gp.lmathome.es → fonografo-gp */
  var familia = app.replace(/-(ge|gp)$/, '');
  var COOKIE = 'lm_cta_' + grado;
  var DOMINIO = '; domain=.lmathome.es; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
  var TESTER = { 'iago gonzalez tester': 1, 'iago gonzalez protester': 1, 'iago gonzalez pro tester': 1 };
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function leerCookie() { var m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([0-9a-fA-F-]{36})').exec(document.cookie || ''); return m ? m[1] : null; }
  function visor() { return /visor=/.test(location.hash || '') || !!window.__VISOR; }
  /* ===== (7-dic-2026, SEGURIDAD · documento 66, paso B) PASE DE CURSO en la pieza común ============================
     PASE_ACTIVO=false → este bloque no hace nada: todo funciona EXACTAMENTE como antes.
     PASE_ACTIVO=true  → no hay cuentas personales de alumnos. En CUALQUIER app que cargue este fichero se borra la cookie
     compartida (lm_cta_ge / lm_cta_gp), no se vuelve a poner y no se manda ningún latido. Las cuentas del profesor siguen
     entrando en el portal, que no usa la cookie. NO se toca lm_vol_cuenta (lo usa el profesor con Protester en los portales
     temáticos del aula): a las cuentas de alumnos las para la nube al congelarlas (paso E).
     Deshacer: PASE_ACTIVO=false (la cookie vuelve a ponerse sola cuando el alumno entra en el portal con su cuenta). */
  var PASE_ACTIVO = false;
  if (PASE_ACTIVO) {
    try { ['lm_cta_ge', 'lm_cta_gp'].forEach(function (c) { if (new RegExp('(?:^|;\\s*)' + c + '=').test(document.cookie || '')) document.cookie = c + '=; max-age=0' + DOMINIO; }); } catch (e) {}
    window.LMLatido = { app: app, grado: grado, portal: ES_PORTAL, pase: true };
    return;
  }
  window.LMLatido = { app: app, grado: grado, portal: ES_PORTAL };

  /* ---------- en el portal: la cuenta, a la cookie compartida ---------- */
  if (ES_PORTAL) {
    var ultimo = '#';
    var apuntar = function () {
      if (visor()) return;   /* en el Ojeador la sesión es la del alumno que se mira: no se apunta en este navegador */
      var s = null; try { s = JSON.parse(localStorage.getItem(grado === 'gp' ? 'lmpro_session' : 'lmeav_session') || 'null'); } catch (e) {}
      if (!s && window.__LM_SES) s = window.__LM_SES;
      /* (13-nov-2026, Iago) las cuentas Tester/Protester cuentan como un alumno más, para que él pueda probar el 👍 y «Mi actitud» */
      var id = (s && s.id && s.estado === 'validado') ? String(s.id) : '';
      if (id === ultimo) return;
      ultimo = id;
      try {
        if (id) document.cookie = COOKIE + '=' + id + '; max-age=2592000' + DOMINIO;
        else if (leerCookie()) document.cookie = COOKIE + '=; max-age=0' + DOMINIO;
      } catch (e) {}
    };
    apuntar();
    var n = 0, t = setInterval(function () { apuntar(); if (++n > 120) { clearInterval(t); setInterval(apuntar, 30000); } }, 2000);
    return;
  }

  /* ---------- en los subportales: el latido ---------- */
  /* (5-nov-2026, Iago) «si están en Entonación at home, quiero que me llegue como notificación que ese alumno ha practicado…
     tanto elemental como profesional»: RITMO, Entonación y Dictados también cuentan cuando se practica por libre (las tareas
     siguen fuera por los ?quizCarta, ?introCarta, ?envio… de abajo). Fuera solo los portales y el Carrusel, que es de clase
     (los móviles entran por el QR). Para volver a como estaba: (ritmo|entonacion|dictado|carrusel|portal). */
  if (/^(carrusel|portal)$/.test(familia)) return;
  if (q.fichaId || q.ficha || q.quizCarta || q.introCarta || q.quiz || q.carta || q.envio || q.revision || q.panel) return;
  if (visor() || window.__SUITE_ALUMNO) return;
  try {
    var deDonde = document.referrer ? new URL(document.referrer).hostname : '';
    if (/^(diario|acceso)\.lmathome\.es$|^correccion[a-z0-9-]*\.lmathome\.es$|\.netlify\.app$/.test(deDonde)) sessionStorage.setItem('lm_latido_no', '1');
    if (sessionStorage.getItem('lm_latido_no') === '1' || sessionStorage.getItem('lm_piel_pestana') === 'diario') return;
  } catch (e) {}
  if (!leerCookie()) return;

  var ultimoToque = 0, acc = 0, toques = [];   /* toques de verdad: [instante, cosa tocada] */
  var INTERACTIVO = 'button,a[href],input,select,textarea,label,summary,[role="button"],[role="slider"],[role="checkbox"],[role="radio"],[role="option"],[role="tab"],[onclick],[tabindex],[data-lm-ej],svg,canvas,.btn,.boton,.key,.tecla';
  function toque(ev) {
    var t = ev && ev.target, cosa = null;
    if (ev && (ev.type === 'input' || ev.type === 'change' || ev.type === 'keydown')) {
      if (ev.type === 'keydown' && (ev.repeat || /^(Shift|Control|Alt|Meta|CapsLock|Tab)$/.test(ev.key || ''))) return;   /* una tecla dejada pulsada no son varias */
      cosa = t || document.activeElement || 'tecla';
    } else {
      try { cosa = t && t.closest ? t.closest(INTERACTIVO) : null; } catch (e) { cosa = null; }
      if (!cosa) return;   /* pulsar en el fondo vacío no es practicar */
    }
    var ahora = Date.now(); ultimoToque = ahora;
    toques.push([ahora, cosa]); if (toques.length > 30) toques.shift();
    /* (12-nov-2026, Iago) «en Teoría quiero que le den al botón corregir»: al corregir, el ejercicio queda marcado en la sesión
       y en «Mi actitud» solo cuenta el tiempo de los ejercicios corregidos. */
    try {
      if (familia === 'teoria' && cosa && cosa.nodeType === 1) {
        var tx = (cosa.textContent || '').replace(/\s+/g, ' ').trim();
        if (tx.length < 40 && /corregir|comprobar/i.test(tx)) marcaCorregido();
      }
    } catch (e) {}
  }
  var marcados = {};
  function marcaCorregido() {
    var cta = leerCookie(), ej = ejercicio(); if (!cta || !ej || window.__SUITE_ALUMNO) return;
    var ahora = Date.now(); if (marcados[ej] && ahora - marcados[ej] < 30000) return; marcados[ej] = ahora;
    try {
      fetch(SB + '/rest/v1/rpc/suite_actividad_marca', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: 'Bearer ' + ANON },
        body: JSON.stringify({ p_cuenta_id: cta, p_app: app, p_ejercicio: ej })
      }).catch(function () {});
    } catch (e) {}
  }
  function practicando() {
    var ahora = Date.now();
    if (ahora - ultimoToque >= T.quieto) return false;
    var cosas = [];
    for (var i = toques.length - 1; i >= 0 && ahora - toques[i][0] < T.ventana; i--) { if (cosas.indexOf(toques[i][1]) === -1) cosas.push(toques[i][1]); if (cosas.length >= 2) return true; }
    return false;
  }
  var EV = ['pointerdown', 'keydown', 'touchstart', 'input', 'change'];
  function enganchar(doc) {
    if (!doc || doc.__lmLatido) return;
    doc.__lmLatido = 1;
    EV.forEach(function (ev) { try { doc.addEventListener(ev, toque, { capture: true, passive: true }); } catch (e) {} });
  }
  enganchar(document);
  /* (13-nov-2026, C0 · «Qué suma» v2) un vídeo mudo, sin volumen o en bucle (láminas animadas, esperas) no es estar viendo nada;
     un portal que narra por WebAudio puede decirlo con data-lm-sonando="1"; y sin tocar nada en 10 min, el vídeo deja de contar */
  function suenaDeVerdad(x) { return !x.paused && !x.ended && x.currentTime > 0 && !x.muted && x.volume > 0 && !x.loop; }
  function sonando() {
    if (Date.now() - ultimoToque > 600000) return false;
    try { if (document.querySelector('[data-lm-sonando="1"]')) return true; } catch (e) {}
    var m = document.querySelectorAll('video, audio');
    for (var i = 0; i < m.length; i++) { if (suenaDeVerdad(m[i])) return true; }
    /* (17-oct-2026, Iago: «qué tipo de ejercicios hizo, cuánto tiempo estuvo en cada uno») también el vídeo o el audio que suena
       dentro de un iframe de la misma web: los vídeos de Teoría (intros/…) van en uno y, vistos sin tocar nada, a los 2 minutos
       dejaban de contar. Los iframes de otra web no se pueden mirar (contentDocument es null): no cuentan, como antes. */
    try {
      var fr = document.querySelectorAll('iframe');
      for (var j = 0; j < fr.length; j++) {
        var dd = null; try { dd = fr[j].contentDocument; } catch (e) {}
        if (!dd) continue;
        var mm = dd.querySelectorAll('video, audio');
        for (var k = 0; k < mm.length; k++) { if (suenaDeVerdad(mm[k])) return true; }
      }
    } catch (e) {}
    return false;
  }
  /* el ejercicio: en Teoría, la vista que se ve (view-intervalos → «intervalos»); en otras, si la app lo dice */
  function ejercicio() {
    try {
      var d = document.querySelector('[data-lm-ejercicio]');
      if (d) return d.getAttribute('data-lm-ejercicio') || null;
      if (familia === 'teoria') {
        var vs = document.querySelectorAll('[id^="view-"]');
        for (var i = 0; i < vs.length; i++) {
          var el = vs[i];
          if (el.offsetParent !== null && el.id !== 'view-home' && el.id !== 'view-profesor') return el.id.slice(5);
        }
      }
    } catch (e) {}
    return null;
  }
  function latido(seg, ultimoDeVerdad) {
    var cta = leerCookie(); if (!cta || window.__SUITE_ALUMNO) return;
    try {
      fetch(SB + '/rest/v1/rpc/suite_actividad_ping', {
        method: 'POST', keepalive: !!ultimoDeVerdad,
        headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: 'Bearer ' + ANON },
        body: JSON.stringify({ p_cuenta_id: cta, p_app: app, p_origen: ejercicio(), p_segundos: Math.min(90, Math.round(seg)) })
      }).catch(function () {});
    } catch (e) {}
    if (window.LMLatido) window.LMLatido.enviados = (window.LMLatido.enviados || 0) + 1;
  }
  setInterval(function () {
    try { var fr = document.querySelectorAll('iframe'); for (var i = 0; i < fr.length; i++) { try { enganchar(fr[i].contentDocument); } catch (e) {} } } catch (e) {}
    if (document.visibilityState !== 'visible') return;
    if (familia === 'teoria' && !ejercicio()) return;   /* en Teoría, el menú del inicio no es practicar (como el contador de siempre) */
    var ej = ejercicio(); if (ej && /^(portada|lugares)$|-carga$/.test(ej)) return;   /* (12-nov-2026) la portada y la carga de los portales, no */
    /* (12-nov-2026, Iago) «en Teoría ver vídeos o apuntes no cuenta: un alumno puede poner vídeos y no estar pendiente»: en Teoría
       solo cuenta practicar de verdad (tocar cosas distintas); un vídeo sonando, no. En los demás (portales temáticos…), como antes. */
    if (practicando() || (familia !== 'teoria' && sonando())) acc += 1;   /* un segundo más de práctica */
  }, T.s);
  setInterval(function () { if (acc >= 20) { latido(acc); acc = 0; } }, T.minuto);
  /* (13-nov-2026, Iago, «Qué suma» v2) Portales: «cada capítulo tiene que verse entero» (entre nosotros, con el 75 % ya cuenta).
     El portal dice cuánto lleva del capítulo en data-lm-progreso (0–1), en el mismo elemento que data-lm-ejercicio.
     Se manda el máximo alcanzado (suite_actividad_progreso) al subir 5 puntos (como mucho cada 20 s) o al cruzar el 75 % / el 100 %. */
  var progEnv = {}, progT = {}, progVisto = {};
  function mandaProg(ej, p, cta) {
    progEnv[ej] = p; progT[ej] = Date.now();
    try {
      fetch(SB + '/rest/v1/rpc/suite_actividad_progreso', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: 'Bearer ' + ANON },
        body: JSON.stringify({ p_cuenta_id: cta, p_app: app, p_clave: ej, p_pct: p })
      }).catch(function () {});
    } catch (e) {}
  }
  /* (13-nov-2026, C0) también al salir u ocultar la página y al cambiar de capítulo se manda lo que falte: antes, quien pulsaba
     «Volver» en menos de 5 s tras el final perdía el 100 % */
  function mirarProg(forzar) {
    try {
      var d = document.querySelector('[data-lm-ejercicio][data-lm-progreso]');
      if (d) {
        var ej = d.getAttribute('data-lm-ejercicio'), p = parseFloat(d.getAttribute('data-lm-progreso'));
        if (ej && p >= 0 && !/^(portada|lugares)$|-carga$/.test(ej)) { p = Math.min(1, Math.round(p * 1000) / 1000); if (p > (progVisto[ej] || 0)) progVisto[ej] = p; }
      }
      var cta = leerCookie(); if (!cta || window.__SUITE_ALUMNO) return;
      var actual = d && d.getAttribute('data-lm-ejercicio');
      Object.keys(progVisto).forEach(function (k) {
        var q = progVisto[k], antes = progEnv[k] || 0; if (q <= antes) return;
        var cruza = (antes < 0.75 && q >= 0.75) || (antes < 1 && q >= 1);
        if (forzar || k !== actual || cruza || (q - antes >= 0.05 && Date.now() - (progT[k] || 0) >= 20000)) mandaProg(k, q, cta);
      });
    } catch (e) {}
  }
  setInterval(function () { mirarProg(false); }, 5 * T.s);
  try {
    var progMO = null;
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { try { var t = m.target, ej = t.getAttribute('data-lm-ejercicio'), p = parseFloat(t.getAttribute('data-lm-progreso'));   /* se apunta ya: un cambio rápido de capítulo no lo pierde */
        if (ej && p >= 0 && !/^(portada|lugares)$|-carga$/.test(ej)) { p = Math.min(1, Math.round(p * 1000) / 1000); if (p > (progVisto[ej] || 0)) progVisto[ej] = p; } } catch (e) {} });
      if (progMO) return; progMO = setTimeout(function () { progMO = null; mirarProg(false); }, 400); })
      .observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['data-lm-progreso', 'data-lm-ejercicio'] });
  } catch (e) {}
  function soltar() { mirarProg(true); if (acc >= 20) { latido(acc, true); acc = 0; } }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') soltar(); });
  window.addEventListener('pagehide', soltar);
})();
