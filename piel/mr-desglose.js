/* LM at home · «Mis resultados» · LUPA DEL EXAMEN DE TEORÍA Y DE DICTADO (3-dic-2026, Iago)
   «En la nota de examen de teoría y de dictado, arriba a la derecha de la celda, una lupa discreta que si pulsas te abre una
    ventanita emergente con el desglose… del examen de teoría, la barra de cada una de las 10 preguntas con su título… y en el
    dictado, el ritmo sobre 4, las alturas, la armadura, el compás, lo que he restado… Sin poner el examen per se, porque es
    contenido confidencial.» «En GP y en GE también, cada uno con su nota y su desglose.»
   · Datos: RPC suite_mi_desglose_examen(p_cuenta_id) → solo puntos (vale la última corrección). Si Iago cambió la nota a mano
     en el Diario y ya no coincide con la de la app, no hay lupa (el desglose no explicaría esa nota).
   · Títulos de teoría: piel/examenes/teoria-titulos.json (solo el tipo de ejercicio de cada pregunta, por grupo).
   · Solo se pone la lupa si la nota que se ve en la celda es la misma del desglose.
   Lo cargan los dos portales (index.html de LMEAVathome y de lmpro). Quitarlo: borrar su <script>. */
(function () {
  'use strict';
  if (window.__mrDesglose) return; window.__mrDesglose = true;
  var SB = 'https://woiptkyrxkbpnvioypit.supabase.co';
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndvaXB0a3lyeGticG52aW95cGl0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY0NzI2ODYsImV4cCI6MjA5MjA0ODY4Nn0.B2nKgj5rD0rkdLeMIrd9KgD8lUPWsBT4Y7aCtmnvbjA';
  var TITULOS = 'https://ge.lmathome.es/piel/examenes/teoria-titulos.json?v=1';
  var D = { cuenta: null, datos: null, titulos: null, cargando: null };

  function cuenta() {
    var ks = ['lmpro_session', 'lmeav_session'], s = null;
    for (var i = 0; i < ks.length && !s; i++) { try { var x = JSON.parse(localStorage.getItem(ks[i]) || 'null'); if (x && x.id && x.estado === 'validado') s = x; } catch (e) {} }
    if (!s && window.__LM_SES && window.__LM_SES.id && window.__LM_SES.estado === 'validado') s = window.__LM_SES;
    return s ? s.id : null;
  }
  function f2(n) { return (n == null || isNaN(n)) ? '—' : Number(n).toFixed(2).replace('.', ','); }
  function nc(n) { var v = Math.round(Number(n) * 100) / 100; return String(v).replace('.', ','); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? null : n; }

  function cargar() {
    var id = cuenta(); if (!id) return Promise.resolve(null);
    if (D.cuenta === id && D.datos) return Promise.resolve(D.datos);
    if (D.cargando && D.cuenta === id) return D.cargando;
    D.cuenta = id;
    var h = { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json' };
    D.cargando = Promise.all([
      fetch(SB + '/rest/v1/rpc/suite_mi_desglose_examen', { method: 'POST', headers: h, body: JSON.stringify({ p_cuenta_id: id }) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      D.titulos ? Promise.resolve(D.titulos) : fetch(TITULOS, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (r) { D.datos = (r[0] && r[0].ok) ? r[0] : { ok: false, ex: {} }; D.titulos = r[1] || D.titulos || {}; D.cargando = null; return D.datos; });
    return D.cargando;
  }

  function css() {
    if (document.getElementById('mrd-css')) return;
    var s = document.createElement('style'); s.id = 'mrd-css';
    s.textContent =
      '#mr-body .mr-ap.mrd-con{position:relative}' +
      '.mrd-lupa{position:absolute;top:3px;right:3px;width:20px;height:20px;padding:0;margin:0;border:0;border-radius:6px;background:transparent;color:#fff;opacity:.7;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
      '.mrd-lupa:hover,.mrd-lupa:focus-visible{opacity:1;background:rgba(0,0,0,.16);outline:none}' +
      '.mrd-lupa svg{width:13px;height:13px;display:block}' +
      '#mrd-velo{position:fixed;inset:0;z-index:2147483000;background:rgba(4,7,18,.72);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px}' +
      '#mrd-velo .mrd-p{width:100%;max-width:440px;max-height:calc(100vh - 32px);overflow:auto;background:#0f1630;border:1px solid rgba(255,255,255,.09);border-top:4px solid var(--c,#ec4899);border-radius:16px;color:#eef2ff;font-family:inherit;box-shadow:0 18px 60px rgba(0,0,0,.5)}' +
      '#mrd-velo .mrd-cab{display:flex;align-items:center;gap:12px;padding:14px 16px 10px}' +
      '#mrd-velo .mrd-tit{flex:1;min-width:0}' +
      '#mrd-velo .mrd-tit b{display:block;font-size:12px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:var(--c,#ec4899)}' +
      '#mrd-velo .mrd-tit span{display:block;font-size:13px;color:#a9b3d6;margin-top:2px}' +
      '#mrd-velo .mrd-nota{font-size:30px;font-weight:900;font-variant-numeric:tabular-nums;line-height:1}' +
      '#mrd-velo .mrd-nota.mal{color:#f87171}' +
      '#mrd-velo .mrd-x{width:34px;height:34px;flex:0 0 34px;border-radius:9px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:#fff;font-size:16px;cursor:pointer;padding:0}' +
      '#mrd-velo .mrd-cuerpo{padding:4px 16px 16px;display:flex;flex-direction:column;gap:7px}' +
      '#mrd-velo .mrd-sec{font-size:10.5px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#8b97c4;margin-top:6px}' +
      '#mrd-velo .mrd-f{display:grid;grid-template-columns:18px minmax(0,1fr) 92px 44px;align-items:center;gap:8px;font-size:13px}' +
      '#mrd-velo .mrd-f.sin-n{grid-template-columns:minmax(0,1fr) 92px 44px}' +
      '#mrd-velo .mrd-n{color:#8b97c4;font-size:11px;font-weight:800;text-align:right}' +
      '#mrd-velo .mrd-l{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#mrd-velo .mrd-b{height:8px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden}' +
      '#mrd-velo .mrd-b i{display:block;height:100%;border-radius:5px;background:var(--c,#ec4899)}' +
      '#mrd-velo .mrd-v{text-align:right;font-weight:900;font-variant-numeric:tabular-nums}' +
      '#mrd-velo .mrd-v small{font-weight:700;color:#8b97c4}' +
      '#mrd-velo .mrd-ok{display:inline-block;font-size:11px;font-weight:900;padding:2px 7px;border-radius:6px;background:rgba(74,222,128,.16);color:#4ade80}' +
      '#mrd-velo .mrd-no{display:inline-block;font-size:11px;font-weight:900;padding:2px 7px;border-radius:6px;background:rgba(248,113,113,.16);color:#f87171}' +
      '#mrd-velo .mrd-menos{display:flex;justify-content:space-between;gap:10px;font-size:13px}' +
      '#mrd-velo .mrd-menos b{color:#f87171;font-variant-numeric:tabular-nums;white-space:nowrap}' +
      '#mrd-velo .mrd-tot{display:flex;justify-content:space-between;border-top:1px solid rgba(255,255,255,.1);margin-top:6px;padding-top:9px;font-size:14px;font-weight:900}' +
      '#mrd-velo .mrd-pie{font-size:11.5px;color:#8b97c4;margin-top:2px}' +
      '@media (max-width:420px){#mrd-velo .mrd-f{grid-template-columns:16px minmax(0,1fr) 64px 40px;gap:6px;font-size:12px}#mrd-velo .mrd-f.sin-n{grid-template-columns:minmax(0,1fr) 64px 40px}}';
    document.head.appendChild(s);
  }
  var LUPA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';

  function cerrar() { var v = document.getElementById('mrd-velo'); if (v) v.remove(); document.removeEventListener('keydown', teclas, true); }
  function teclas(e) { if (e.key === 'Escape') { e.preventDefault(); cerrar(); } }
  function fila(n, label, frac, valor, sinN) {
    return '<div class="mrd-f' + (sinN ? ' sin-n' : '') + '">' + (sinN ? '' : '<span class="mrd-n">' + n + '</span>') + '<span class="mrd-l" title="' + esc(label) + '">' + esc(label) + '</span>' +
      '<span class="mrd-b"><i style="width:' + Math.max(0, Math.min(100, frac * 100)).toFixed(1) + '%"></i></span><span class="mrd-v">' + valor + '</span></div>';
  }
  function cuerpoTeoria(x, t) {
    var pct = (x.d && x.d.pct) || [], gr = (D.datos && D.datos.grupo) || '', tt = (D.titulos && D.titulos[t] && D.titulos[t][gr]) || [];
    var h = '';
    pct.forEach(function (p, i) { var v = num(p) || 0; h += fila(i + 1, tt[i] || ('Pregunta ' + (i + 1)), v / 100, nc(v / 100)); });
    h += '<div class="mrd-tot"><span>Nota</span><span>' + f2(x.nota) + '</span></div>';
    h += '<div class="mrd-pie">Cada pregunta vale 1 punto. La barra es lo que conseguiste en cada una.</div>';
    return h;
  }
  function cuerpoDictado(x) {
    var d = x.d || {}, h = '<div class="mrd-sec">Lo que sumas</div>';
    var si = function (v) { return num(v) >= 1 ? '<span class="mrd-ok">✓ 1</span>' : '<span class="mrd-no">✗ 0</span>'; };
    h += '<div class="mrd-f sin-n"><span class="mrd-l">Armadura</span><span></span><span class="mrd-v">' + si(d.armadura) + '</span></div>';
    h += '<div class="mrd-f sin-n"><span class="mrd-l">Compás</span><span></span><span class="mrd-v">' + si(d.compas) + '</span></div>';
    h += fila(0, 'Ritmo', (num(d.ritmo) || 0) / 4, nc(num(d.ritmo) || 0) + ' <small>/4</small>', true);
    h += fila(0, 'Alturas', (num(d.alturas) || 0) / 4, nc(num(d.alturas) || 0) + ' <small>/4</small>', true);
    var menos = [];
    if (d.pres_8compases === true) menos.push(['Los 8 compases', 1]);
    if (d.pres_clave === true) menos.push(['Clave en los dos pentagramas', 0.5]);
    if (d.pres_armadura === true) menos.push(['Armadura en los dos pentagramas', 0.25]);
    if (d.pres_compas_primer === true) menos.push(['Compás en el primer pentagrama', 0.25]);
    if (d.pres_doble_barra === true) menos.push(['Doble barra final', 0.25]);
    if (num(d.pres_alteraciones) > 0) menos.push(['Alteraciones accidentales', num(d.pres_alteraciones)]);
    if (num(d.pres_caligrafia) > 0) menos.push(['Caligrafía y limpieza', num(d.pres_caligrafia)]);
    if (num(d.otro_puntos) > 0) menos.push([String(d.otro_desc || '').trim() ? 'Otro: ' + String(d.otro_desc).trim() : 'Otro', num(d.otro_puntos)]);
    if (menos.length) {
      h += '<div class="mrd-sec">Lo que te resta</div>';
      menos.forEach(function (m) { h += '<div class="mrd-menos"><span>' + esc(m[0]) + '</span><b>−' + nc(m[1]) + '</b></div>'; });
    }
    h += '<div class="mrd-tot"><span>Nota</span><span>' + f2(x.nota) + '</span></div>';
    return h;
  }
  function abrir(ap, t, color) {
    var x = D.datos && D.datos.ex && D.datos.ex[t + ':' + ap]; if (!x) return;
    cerrar(); css();
    var v = document.createElement('div'); v.id = 'mrd-velo'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
    var nombre = ap === 'teoria' ? 'Teoría' : 'Dictado', mal = num(x.nota) != null && num(x.nota) < 5;
    v.innerHTML = '<div class="mrd-p" style="--c:' + esc(color || '#ec4899') + '"><div class="mrd-cab"><div class="mrd-tit"><b>' + nombre + '</b><span>Examen del ' + esc(t) + ' · de dónde sale tu nota</span></div>' +
      '<div class="mrd-nota' + (mal ? ' mal' : '') + '">' + f2(x.nota) + '</div><button type="button" class="mrd-x" aria-label="Cerrar">✕</button></div>' +
      '<div class="mrd-cuerpo">' + (ap === 'teoria' ? cuerpoTeoria(x, t) : cuerpoDictado(x)) + '</div></div>';
    v.addEventListener('click', function (e) { if (e.target === v || e.target.closest('.mrd-x')) cerrar(); });
    document.body.appendChild(v);
    document.addEventListener('keydown', teclas, true);
  }

  function pintar() {
    var body = document.getElementById('mr-body'); if (!body || !D.datos || !D.datos.ok) return;
    css();
    body.querySelectorAll('.mr-ex').forEach(function (row) {
      var tEl = row.querySelector('.mr-extrim'); if (!tEl) return;
      var t = tEl.textContent.trim();
      ['teoria', 'audicion'].forEach(function (ap) {
        var cell = row.querySelector('.mr-ap-' + ap); if (!cell || cell.querySelector('.mrd-lupa')) return;
        var x = D.datos.ex[t + ':' + ap]; if (!x || x.a_mano) return;
        var nEl = cell.querySelector('.mr-ap-n'), visto = nEl ? num(nEl.textContent) : null;
        if (visto == null || Math.abs(visto - Number(x.nota)) > 0.005) return;   /* la celda enseña otra nota: sin lupa */
        var color = cell.style.getPropertyValue('--apc') || '';
        var b = document.createElement('button'); b.type = 'button'; b.className = 'mrd-lupa';
        b.title = 'De dónde sale esta nota'; b.setAttribute('aria-label', 'De dónde sale esta nota'); b.innerHTML = LUPA;
        b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); abrir(ap, t, color.trim()); });
        cell.classList.add('mrd-con'); cell.appendChild(b);
      });
    });
  }
  var tPend = 0;
  function revisar() {
    clearTimeout(tPend);
    tPend = setTimeout(function () {
      var body = document.getElementById('mr-body'); if (!body || !body.querySelector('.mr-ex .mr-aps')) return;
      cargar().then(pintar);
    }, 150);
  }
  new MutationObserver(revisar).observe(document.documentElement, { childList: true, subtree: true });
  revisar();
  window.LMDesgloseExamen = { abrir: abrir, recargar: function () { D.datos = null; revisar(); } };
})();
