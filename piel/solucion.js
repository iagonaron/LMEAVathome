/* LM at home · SOLUCIÓN CON EL CÓDIGO DE LA FICHA (encargo 82, decisiones 544, 545, 571 y 601 · SEGURIDAD, 11-dic-2026)
   QUÉ: en el portal sin cuentas (pase de curso), dos botones junto a la campana:
     · rosa (ficha), en GE y GP: «Solución de tu ficha».
     · naranja (dictado), solo en GP: «Solución del dictado».
   Los dos piden lo mismo: el código de 4 letras que lleva impresa la hoja. No hace falta escribir el número de ficha: cada código
   es de una sola ficha. Sirve también para fichas antiguas.
   QUÉ VIAJA: solo el código que escribe el alumno, a la función suite_solucion de la nube. No se envía ni se guarda quién es,
   ni en el navegador ni en la nube. La nube solo conoce la huella de un código cuando el profesor ha puesto la nota.
   LO QUE DEVUELVE LA NUBE: { ok, numero, urls:[imágenes de la solución] } o { ok:false, error:'no'|'tope'|'sin_solucion' }. Solo se
   pintan imágenes del almacén público del proyecto (png/jpg/webp); la solución se ve a pantalla completa, las caras juntas.
   SIN LA FUNCIÓN EN LA NUBE (todavía no aplicada) los botones NO se pintan: LM_SOLUCION_ON tiene que ser true en el index.
   Quitarlo: borrar la línea que carga este fichero en los index de GE y GP. */
(function () {
  'use strict';
  if (window.LMSolucion) return;
  var P = window.LM_PASE || {};
  if (!P.activo || window.LM_SOLUCION_ON !== true) return;
  var GP = /(^|\.)gp\.lmathome\.es$/.test(location.hostname) || /gp$/i.test(String(P.curso || '')) || /2gp/i.test(String(P.rpc || ''));
  var ALFA = 'BCDFGHJKMNPRSTVWXZ';
  var ICO = {
    ficha: '<path d="M7 3.5h7l3.5 3.5v13.5H7z"/><path d="M14 3.5V7h3.5"/><path d="M9.8 12h4.6M9.8 15.5h4.6"/>',
    dictado: '<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13.5" width="4" height="6" rx="1.6"/><rect x="16.5" y="13.5" width="4" height="6" rx="1.6"/>'
  };
  var T = {
    ficha: { color: '#ec4899', titulo: 'Solución de tu ficha', cosa: 'Ficha', compara: 'compara tu ficha corregida con la solución',
      intro: 'Cuando te entreguen la ficha corregida, aquí puedes ver la solución. Escribe el código de tu ficha.',
      pista: 'Lo tienes arriba a la derecha de la hoja, debajo de NOTA.',
      no: 'No encuentro ese código. Revisa que lo has escrito bien. Si está bien, tu ficha todavía no está corregida: el código solo servirá cuando el profesor te haya puesto nota.',
      falta: 'Tu ficha ya está corregida, pero su solución todavía no está subida. Vuelve a probar más tarde o pregúntame en clase.' },
    dictado: { color: '#f97316', titulo: 'Solución de tu dictado', cosa: 'Dictado', compara: 'compara tu dictado corregido con la solución',
      intro: 'Si ya te entregaron el dictado con la nota, pero no estuviste en clase el día de la corrección, aquí puedes ver la solución. Escribe el código de tu ficha.',
      pista: 'Es el mismo código de la ficha: arriba a la derecha de la hoja, debajo de NOTA.',
      no: 'No encuentro ese código. Revisa que lo has escrito bien. Si está bien, tu dictado todavía no está corregido: el código solo servirá cuando el profesor te haya puesto nota.',
      falta: 'Tu dictado ya tiene nota, pero su solución todavía no está subida. Vuelve a probar más tarde o pregúntame en clase.' }
  };
  var COMUN = { tope: 'Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.',
    red: 'Ahora no he podido comprobarlo. Mira tu conexión y vuelve a probar.',
    forma: 'El código son 4 letras: las que ves en tu ficha junto a «Código solución».' };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function letra(c) { return String(c || '').toUpperCase().replace(/[^A-Z]/g, ''); }
  function valido(c) { return c.length === 4 && c.split('').every(function (x) { return ALFA.indexOf(x) >= 0; }); }
  function urlBuena(u) { return /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/[A-Za-z0-9._\/-]+\.(png|jpg|jpeg|webp)$/i.test(String(u || '')); }
  function cursoRot() { var m = /^(\d)(G[ep])/i.exec(String(P.rpc || '')); return m ? m[1] + '.º ' + m[2].toUpperCase() : (GP ? '2.º GP' : '4.º GE'); }
  function svg(que) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[que] + '</svg>'; }

  function css() {
    if (document.getElementById('lm-sol-css')) return;
    var st = document.createElement('style'); st.id = 'lm-sol-css';
    st.textContent =
      '.portal-bell.lm-sol-btn{display:inline-flex!important;align-items:center;justify-content:center;order:-6;margin:0;color:#fff}' +
      /* (Iago, 11-dic 12:30) el carrusel, pegado a la campana (el segundo por la derecha): ficha y dictado van a su izquierda, y la taza, la primera */
      '#lm-taza-btn.portal-bell{order:-7!important}' +
      '.portal-bell.lm-sol-btn svg,.ls-ico svg{width:22px;height:22px;fill:none;stroke:#fff;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
      '#lm-sol-ficha.portal-bell{border-color:#ec4899!important;background:#ec4899!important;background-image:none!important}' +
      '#lm-sol-dictado.portal-bell{border-color:#f97316!important;background:#f97316!important;background-image:none!important}' +
      '.portal-bell.lm-sol-btn:hover{filter:brightness(1.1);box-shadow:0 4px 16px rgba(0,0,0,.35)}' +
      '#lm-sol{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483100;background:rgba(4,10,20,.58);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);display:flex;align-items:flex-start;justify-content:center;padding:18px;overflow:auto;font-family:inherit}' +
      '#lm-sol .ls-caja{width:100%;max-width:560px;margin:auto;background:#0d142e;border:2px solid var(--ls,#ec4899);border-radius:18px;padding:22px 26px 24px;color:#eef2fb;box-shadow:0 26px 80px rgba(0,0,0,.6);text-align:left}' +
      '.ls-ico{flex:none;width:36px;height:36px;border-radius:9px;background:var(--ls,#ec4899);display:inline-flex;align-items:center;justify-content:center}' +
      '#lm-sol .ls-cab{display:flex;align-items:center;gap:12px;margin:0 0 16px}' +
      '#lm-sol h3{flex:1;margin:0;font-size:21px;line-height:1.2;font-weight:800;color:#fff}' +
      '#lm-sol .ls-x,#lm-sol-v .ls-volver{border:1.5px solid rgba(255,255,255,.3);background:transparent;color:#fff;border-radius:8px;cursor:pointer;font:700 14px system-ui,sans-serif}' +
      '#lm-sol .ls-x{flex:none;width:32px;height:32px;line-height:1}' +
      '#lm-sol p{margin:0 0 18px;font-size:15px;line-height:1.5;color:#e2e8f5}' +
      '#lm-sol .ls-cas{display:flex;gap:12px;justify-content:center;margin:0 0 12px}' +
      '#lm-sol .ls-cas input{width:62px;height:68px;border-radius:12px;border:2px solid rgba(255,255,255,.32);background:rgba(255,255,255,.07);color:#fff;font:800 32px/1 system-ui,sans-serif;text-align:center;text-transform:uppercase;padding:0;outline:none;caret-color:var(--ls,#ec4899)}' +
      '#lm-sol .ls-cas input:focus{border-color:var(--ls,#ec4899);box-shadow:0 0 0 3px rgba(255,255,255,.08)}' +
      '#lm-sol .ls-pista{margin:0 0 16px;font-size:12.5px;line-height:1.4;color:#aeb9d1;text-align:center}' +
      '#lm-sol .ls-ver{display:block;width:100%;height:50px;border:0;border-radius:10px;background:var(--ls,#ec4899);color:#fff;font:800 15.5px system-ui,sans-serif;cursor:pointer}' +
      '#lm-sol .ls-ver[disabled]{opacity:.55;cursor:default}' +
      '#lm-sol .ls-msg{margin:14px 0 0;font-size:14px;line-height:1.5;color:#ffd7a8}#lm-sol .ls-msg:empty{display:none}' +
      '#lm-sol-v{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483101;background:#0b1024;display:flex;flex-direction:column;color:#fff;font-family:inherit}' +
      '#lm-sol-v .ls-barra{flex:none;display:flex;align-items:center;gap:12px;padding:10px 14px;border-bottom:2px solid var(--ls,#ec4899)}' +
      '#lm-sol-v .ls-barra .ls-ico{width:32px;height:32px;border-radius:8px}#lm-sol-v .ls-barra .ls-ico svg{width:19px;height:19px}' +
      '#lm-sol-v .ls-tit{font:800 19px/1.2 system-ui,sans-serif;white-space:nowrap}' +
      '#lm-sol-v .ls-sub{flex:1;min-width:0;font:500 13px/1.3 system-ui,sans-serif;color:#aeb9d1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#lm-sol-v .ls-volver{flex:none;height:34px;padding:0 14px;white-space:nowrap}' +
      '#lm-sol-v .ls-hojas{flex:1;min-height:0;display:flex;gap:12px;align-items:stretch;justify-content:center;padding:12px;overflow:auto}' +
      '#lm-sol-v .ls-hojas img{display:block;height:100%;width:auto;max-width:100%;min-width:0;object-fit:contain;background:#fff;border-radius:8px}' +
      '#lm-sol-v .ls-hojas.una img{width:100%}' +
      '@media (max-width:700px),(orientation:portrait){#lm-sol-v .ls-hojas{flex-direction:column;align-items:center;justify-content:flex-start}#lm-sol-v .ls-hojas img{height:auto;width:100%}#lm-sol-v .ls-sub{display:none}#lm-sol-v .ls-tit{flex:1}}' +
      '@media (max-width:420px){#lm-sol .ls-caja{padding:18px 16px 20px}#lm-sol .ls-cas{gap:9px}#lm-sol .ls-cas input{width:56px;height:62px;font-size:28px}}';
    document.head.appendChild(st);
  }

  function abrir(que) {
    if (document.getElementById('lm-sol')) return;
    css();
    var t = T[que], o = document.createElement('div'); o.id = 'lm-sol'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.style.setProperty('--ls', t.color);
    var cas = ''; for (var i = 0; i < 4; i++) cas += '<input type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="1" aria-label="Letra ' + (i + 1) + ' del código">';
    o.innerHTML = '<div class="ls-caja"><div class="ls-cab"><span class="ls-ico">' + svg(que) + '</span><h3>' + esc(t.titulo) + '</h3><button type="button" class="ls-x" id="lm-sol-x" aria-label="Cerrar">✕</button></div>' +
      '<p>' + esc(t.intro) + '</p><div class="ls-cas" id="lm-sol-cas">' + cas + '</div><div class="ls-pista">' + esc(t.pista) + '</div>' +
      '<button type="button" class="ls-ver" id="lm-sol-ver">Ver la solución</button><div class="ls-msg" id="lm-sol-msg" aria-live="polite"></div></div>';
    document.body.appendChild(o);
    var ins = [].slice.call(o.querySelectorAll('#lm-sol-cas input')), ver = document.getElementById('lm-sol-ver'), msg = document.getElementById('lm-sol-msg');
    function cerrar() { if (o.parentNode) o.parentNode.removeChild(o); document.removeEventListener('keydown', tecla, true); }
    function tecla(e) { if (e.key === 'Escape' && !document.getElementById('lm-sol-v')) cerrar(); }
    document.addEventListener('keydown', tecla, true);
    o.addEventListener('mousedown', function (e) { if (e.target === o) cerrar(); });
    document.getElementById('lm-sol-x').onclick = cerrar;
    function codigo() { return ins.map(function (x) { return letra(x.value).slice(0, 1); }).join(''); }
    function repartir(desde, txt) { txt = letra(txt); for (var k = 0; k < txt.length && desde + k < 4; k++) ins[desde + k].value = txt[k]; var sig = Math.min(3, desde + txt.length); ins[sig].focus(); try { ins[sig].select(); } catch (e) {} }
    ins.forEach(function (x, i) {
      x.addEventListener('input', function () { msg.textContent = ''; var v = letra(x.value); if (v.length > 1) { x.value = ''; repartir(i, v); return; } x.value = v; if (v && i < 3) ins[i + 1].focus(); });
      x.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !x.value && i > 0) { ins[i - 1].value = ''; ins[i - 1].focus(); e.preventDefault(); }
        else if (e.key === 'ArrowLeft' && i > 0) { ins[i - 1].focus(); e.preventDefault(); }
        else if (e.key === 'ArrowRight' && i < 3) { ins[i + 1].focus(); e.preventDefault(); }
        else if (e.key === 'Enter') { e.preventDefault(); mirar(); }
      });
      x.addEventListener('paste', function (e) { var d = (e.clipboardData || window.clipboardData); if (!d) return; e.preventDefault(); msg.textContent = ''; repartir(i, d.getData('text')); });
      x.addEventListener('focus', function () { try { x.select(); } catch (e) {} });
    });
    ver.onclick = mirar;
    setTimeout(function () { try { ins[0].focus(); } catch (e) {} }, 60);
    var ocupado = false;
    function mirar() {
      if (ocupado) return;
      var c = codigo();
      if (!valido(c)) { msg.textContent = COMUN.forma; (ins[Math.min(3, c.length)] || ins[0]).focus(); return; }
      if (typeof window.callRPC !== 'function') { msg.textContent = COMUN.red; return; }
      ocupado = true; ver.disabled = true; msg.textContent = 'Comprobando…';
      Promise.resolve().then(function () { return window.callRPC('suite_solucion', { p_codigo: c, p_que: que }); }).then(function (r) {
        if (!document.body.contains(o)) return;
        if (!r || typeof r !== 'object') { msg.textContent = COMUN.red; return; }
        var us = (Array.isArray(r.urls) ? r.urls : []).filter(urlBuena).slice(0, 4);
        if (r.ok && us.length) { msg.textContent = ''; ver.disabled = false; ocupado = false; ver_(que, c, r, us); return; }
        msg.textContent = r.error === 'tope' ? COMUN.tope : (r.error === 'sin_solucion' || r.ok) ? t.falta : r.error === 'no' ? t.no : COMUN.red;
      }).catch(function () { if (document.body.contains(o)) msg.textContent = COMUN.red; })
        .then(function () { ocupado = false; ver.disabled = false; });
    }
  }
  /* la solución, a pantalla completa (Iago, 09:04: «la ficha se tiene que ver muy grande»): las caras, juntas y a toda la altura */
  function ver_(que, cod, r, us) {
    var t = T[que], v = document.getElementById('lm-sol-v'); if (v && v.parentNode) v.parentNode.removeChild(v);
    var n = r.numero != null && /^\d{1,3}$/.test(String(r.numero)) ? ' ' + Number(r.numero) : '';
    v = document.createElement('div'); v.id = 'lm-sol-v'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.style.setProperty('--ls', t.color);
    v.innerHTML = '<div class="ls-barra"><span class="ls-ico">' + svg(que) + '</span><span class="ls-tit">' + esc(t.cosa + n) + ' · solución</span>' +
      '<span class="ls-sub">' + esc(cursoRot() + ' · código ' + cod + ' · ' + t.compara) + '</span><button type="button" class="ls-volver" id="lm-sol-volver">✕ Volver</button></div>' +
      '<div class="ls-hojas' + (us.length === 1 ? ' una' : '') + '">' + us.map(function (u, i) { return '<img alt="' + esc(t.cosa + n + ' · solución' + (us.length > 1 ? ' · cara ' + (i + 1) : '')) + '" src="' + esc(u) + '">'; }).join('') + '</div>';
    document.body.appendChild(v);
    function fuera() { if (v.parentNode) v.parentNode.removeChild(v); document.removeEventListener('keydown', esc_, true); }
    function esc_(e) { if (e.key === 'Escape') { e.stopPropagation(); fuera(); } }
    document.addEventListener('keydown', esc_, true);
    document.getElementById('lm-sol-volver').onclick = fuera;
  }

  function boton(que) {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'lm-sol-' + que; b.className = 'portal-bell lm-sol-btn lm-sol-' + que;
    b.title = T[que].titulo; b.setAttribute('aria-label', T[que].titulo);
    b.innerHTML = svg(que);
    b.onclick = function (ev) { if (ev) ev.preventDefault(); abrir(que); };
    return b;
  }
  function pintarBotones() {
    var hay = window.LMPase && typeof window.LMPase.tiene === 'function' && window.LMPase.tiene();
    var ya = document.getElementById('lm-sol-ficha');
    if (!hay) { ['lm-sol-ficha', 'lm-sol-dictado'].forEach(function (id) { var x = document.getElementById(id); if (x && x.parentNode) x.parentNode.removeChild(x); }); return false; }
    if (ya) return true;
    var camp = document.getElementById('alu-campana-btn'); if (!camp || !camp.parentNode) return false;
    css();
    camp.parentNode.insertBefore(boton('ficha'), camp);
    if (GP) camp.parentNode.insertBefore(boton('dictado'), camp);
    return true;
  }
  var n = 0, iv = setInterval(function () { if (pintarBotones() || ++n > 80) clearInterval(iv); }, 300);
  if (document.readyState !== 'loading') pintarBotones(); else document.addEventListener('DOMContentLoaded', pintarBotones);
  window.LMSolucion = { abrir: abrir, pintar: pintarBotones };
})();
