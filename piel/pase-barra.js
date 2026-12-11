/* LM at home · PORTAL SIN CUENTAS: «Bienvenido/a, <tu curso>» con «Salir», y la entrada del profesor, discreta
   (SEGURIDAD, 11-dic-2026 · Iago 12:34 y 12:38 · decisión 603)
   1) Con el pase de curso, arriba a la izquierda: «Bienvenido/a, 4.º de Grado Elemental  ⎋ Salir». «Salir» (dos pulsaciones) quita
      el código del curso de ESTE aparato y vuelve a la pantalla de entrada. No toca nada más ni llama a la nube.
      En la vista de alumno de la taza no sale «Salir»: se vuelve con la taza.
   2) En la pantalla de entrada, el enlace «Soy el profesor» pasa a llamarse «Mantenimiento» y baja al pie de la pantalla, muy tenue.
   Quitarlo: borrar la línea que carga este fichero en los index de GE y GP. */
(function () {
  'use strict';
  if (window.LMPaseBarra) return;
  var P = window.LM_PASE || {}; if (!P.activo) return;
  function tiene() { try { return !!(window.LMPase && window.LMPase.tiene()); } catch (e) { return false; } }
  function lee(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function esProfe() { try { var s = JSON.parse(lee(P.ses || '') || 'null'); return !!(s && s.id && /tester/.test(String(s.nombre || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())); } catch (e) { return false; } }
  function enTaza() { return !!lee('lm_taza_' + (P.ses || '')); }
  function css() {
    if (document.getElementById('lm-pb-css')) return;
    var st = document.createElement('style'); st.id = 'lm-pb-css';
    st.textContent =
      'html.lm-pb-on #portal-welcome{display:inline-flex!important}' +
      'html.lm-pb-on #portal-welcome>*:not(#lm-pb){display:none!important}' +
      '#lm-pb{display:none}html.lm-pb-on #lm-pb{display:inline-flex;align-items:center;gap:6px}' +
      '#lm-pb .pw-nombre{color:var(--ink,#fff);font-weight:800}' +
      '#lm-pb-salir.seguro{color:#fff;border-color:#f59e0b;background:rgba(245,158,11,.22)}' +
      '#paseProfeBtn.lm-pb-mant{position:absolute!important;left:50%;bottom:8px;transform:translateX(-50%);margin:0!important;padding:4px 10px!important;width:auto!important;background:none!important;border:0!important;box-shadow:none!important;font:500 10.5px/1.2 system-ui,sans-serif!important;letter-spacing:.04em;color:#cbd5e1!important;opacity:.28!important;text-decoration:none!important;cursor:pointer;z-index:3}' +
      '#paseProfeBtn.lm-pb-mant:hover,#paseProfeBtn.lm-pb-mant:focus-visible{opacity:.7!important}' +
      'html.lm-pb-profe #paseProfeBtn.lm-pb-mant{display:none!important}';
    document.head.appendChild(st);
  }
  function bienvenida() {
    var w = document.getElementById('portal-welcome'); if (!w) return;
    var on = tiene() && !esProfe();
    document.documentElement.classList.toggle('lm-pb-on', on);
    if (!on || document.getElementById('lm-pb')) return;
    css();
    var l = document.createElement('span'); l.className = 'pw-linea'; l.id = 'lm-pb';
    var hi = document.createElement('span'); hi.className = 'pw-hi'; hi.textContent = 'Bienvenido/a,';
    var nom = document.createElement('span'); nom.className = 'pw-nombre'; nom.textContent = String(P.nombre || '');
    l.appendChild(hi); l.appendChild(nom);
    if (!enTaza()) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pw-salir'; b.id = 'lm-pb-salir'; b.textContent = '⎋ Salir';
      b.title = 'Quita el código del curso de este aparato'; var t = null;
      b.onclick = function () {
        if (!b.classList.contains('seguro')) { b.classList.add('seguro'); b.textContent = '¿Salir? Pulsa otra vez'; clearTimeout(t); t = setTimeout(function () { b.classList.remove('seguro'); b.textContent = '⎋ Salir'; }, 4000); return; }
        try { window.LMPase.quitar(); } catch (e) {}
        try { localStorage.removeItem('lm_puerta'); } catch (e) {}
        location.reload();
      };
      l.appendChild(b);
    }
    w.insertBefore(l, w.firstChild);
  }
  function mantenimiento() {
    var b = document.getElementById('paseProfeBtn'), g = document.getElementById('gate'); if (!b || !g || b.classList.contains('lm-pb-mant')) return;
    css();
    b.textContent = 'Mantenimiento'; b.removeAttribute('style'); b.classList.add('lm-pb-mant'); b.setAttribute('aria-label', 'Mantenimiento');
    g.appendChild(b);
    /* el enlace ya no está dentro de «Soy alumno de Iago»: al pulsarlo se despliega ese apartado y se enseña la entrada de siempre */
    b.removeAttribute('onclick'); b.onclick = function (ev) { if (ev) ev.preventDefault(); try { window.abrirAlumno(true); } catch (e) {} try { window.paseProfe(true); } catch (e) {} };
    if (typeof window.paseProfe === 'function' && !window.paseProfe.__lmpb) {
      var orig = window.paseProfe, nueva = function (on) { document.documentElement.classList.toggle('lm-pb-profe', !!on); return orig.apply(this, arguments); };
      nueva.__lmpb = true; window.paseProfe = nueva;
    }
  }
  function paso() { try { bienvenida(); mantenimiento(); } catch (e) {} }
  var n = 0, iv = setInterval(function () { paso(); if (++n > 120) clearInterval(iv); }, 500);
  if (document.readyState !== 'loading') paso(); else document.addEventListener('DOMContentLoaded', paso);
  window.LMPaseBarra = { paso: paso };
})();
