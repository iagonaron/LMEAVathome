/* ============================================================================================================
   TAZA (11-dic-2026, Iago 09:36: «un icono que es una taza de café y que pulsar eso implica ver el portal que ven ellos,
   para no tener que andar saliendo»; 09:37: «discreta, un botón parecido al de la campana») · SEGURIDAD
   · Solo la ven las cuentas del profesor (Tester y Protester) y solo con el pase de curso encendido.
   · Pulsarla: el portal se recarga EXACTAMENTE como lo ve un alumno que ha entrado con el código de su curso. No es una
     imitación: la sesión del profesor se APARCA en este mismo aparato (otra casilla de localStorage, no sale de aquí) y se
     pone el pase del curso, así que corre el mismo código que en casa de un alumno. La taza queda encendida.
   · Pulsarla otra vez: vuelve la sesión del profesor tal cual estaba y, si el pase lo puso la taza, se quita.
   · En vista de alumno no hay cuenta: tampoco mando de clase ni nada del profesor, hasta volver a pulsar la taza.
   · No llama a la nube y no guarda nada nuevo fuera de este aparato.
   Quitarla: borrar la línea <script … taza.js> de index.html (GE y GP). Si quedara una sesión aparcada, basta con volver
   a entrar con el nombre y la contraseña de siempre.
   ============================================================================================================ */
(function () {
  'use strict';
  if (window.__lmTaza) return; window.__lmTaza = 1;
  var P = window.LM_PASE || {};
  if (!P.activo || !P.curso) return;                                   /* sin pase de curso encendido, no hay taza */
  var GP = /(^|\.)gp\.lmathome\.es$/i.test(location.hostname) || /lmpro/i.test(location.pathname) || /gp$/i.test(String(P.curso));
  var KEY = GP ? 'lmpro_session' : 'lmeav_session';
  var APARC = 'lm_taza_' + KEY, KP = 'lm_pase_' + P.curso, KPT = 'lm_taza_pase_' + P.curso;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function norm(t) { return String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[\s.\-_]+/g, '').toLowerCase(); }
  function leer(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function esProfe(s) { return !!(s && s.id && /tester/.test(norm(s.nombre))); }

  var viva = leer(KEY), aparcada = leer(APARC);
  /* si hay una sesión viva, manda ella: lo aparcado sobra (p. ej. volvió a entrar con su contraseña estando en vista de alumno) */
  if (viva && aparcada) { ls(APARC, null); if (ls(KPT) === '1') ls(KPT, null); aparcada = null; }
  if (aparcada && !esProfe(aparcada)) { ls(APARC, null); aparcada = null; }   /* solo se aparca una cuenta del profesor */
  var modo = esProfe(viva) ? 'profe' : (aparcada ? 'alumno' : '');
  if (!modo) return;

  function cambiar() {
    if (modo === 'profe') {
      var cruda = ls(KEY); if (!cruda) return;
      ls(APARC, cruda);
      if (ls(APARC) !== cruda) return;                                 /* si no se pudo aparcar, no se toca la sesión */
      if (ls(KP) !== '1') { ls(KP, '1'); ls(KPT, '1'); }               /* el pase lo pone la taza: al volver, se quita */
      ls(KEY, null);
    } else {
      var guard = ls(APARC); if (!guard) return;
      ls(KEY, guard);
      if (ls(KEY) !== guard) return;
      ls(APARC, null);
      if (ls(KPT) === '1') { ls(KP, null); ls(KPT, null); }
    }
    try { location.reload(); } catch (e) {}
  }

  /* (Iago 09:49) DÓNDE VA: en tu vista, DENTRO de la hilera de herramientas del profesor, entre «Libros» y el metrónomo de Ritmo
     (en GP, que no tiene metrónomo, detrás de «Libros»), con el mismo aspecto que esos botones y la misma separación.
     En vista de alumno, a la IZQUIERDA de todo lo que haya junto a la campana (campana y, cuando existan, los iconos de ficha y dictado). */
  var TAZA = '<path d="M5 10h11v4.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 14.5V10Z"/><path d="M16 11.5h1.4a2.1 2.1 0 0 1 0 4.2H16"/><path d="M8.5 6.6c0-1 1-1.2 1-2.3M12 6.6c0-1 1-1.2 1-2.3"/>';
  function css() {
    if (document.getElementById('lm-taza-css')) return;
    var st = document.createElement('style'); st.id = 'lm-taza-css';
    st.textContent =
      '#lm-taza-btn.lm-ic{background:#243044;color:#fff}' +
      '#lm-taza-btn.portal-bell{display:inline-flex!important;align-items:center;justify-content:center;order:-2;margin:0}' +
      '#lm-taza-btn.portal-bell svg{width:22px;height:22px;fill:none;stroke:#f59e0b;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}' +
      '#lm-taza-btn.portal-bell{border-color:#f59e0b!important;background:linear-gradient(135deg,rgba(245,158,11,.30),rgba(245,158,11,.12))!important}';
    document.head.appendChild(st);
  }
  var intentos = 0;
  function pintar() {
    if (document.getElementById('lm-taza-btn')) return true;
    var txt = modo === 'profe' ? 'Ver el portal como lo ve un alumno' : 'Vista de alumno · pulsa para volver a tu cuenta';
    var b = document.createElement('button'); b.type = 'button'; b.id = 'lm-taza-btn'; b.title = txt; b.setAttribute('aria-label', txt);
    b.onclick = function (ev) { if (ev) ev.preventDefault(); cambiar(); };
    if (modo === 'profe') {
      var lib = document.querySelector('#lm-iconos .lm-ic-libros'), caja = lib && lib.closest ? lib.closest('.lm-ic-w') : null;
      if (!caja && ++intentos < 30) return false;                      /* la hilera del profesor tarda un poco en montarse */
      css();
      if (caja) {
        b.className = 'lm-ic lm-ic-taza';
        b.innerHTML = '<svg class="pl-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + TAZA + '</svg>';
        var w = document.createElement('span'); w.className = 'lm-ic-w'; w.appendChild(b);
        caja.insertAdjacentElement('afterend', w);
        return true;
      }
    }
    var camp = document.getElementById('alu-campana-btn'); if (!camp || !camp.parentNode) return false;
    css();
    b.className = 'portal-bell';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + TAZA + '</svg>';
    camp.parentNode.insertBefore(b, camp.parentNode.firstChild);
    return true;
  }
  var n = 0, iv = setInterval(function () { if (pintar() || ++n > 60) clearInterval(iv); }, 300);
  if (document.readyState !== 'loading') pintar(); else document.addEventListener('DOMContentLoaded', pintar);
  window.LMTaza = { modo: modo, cambiar: cambiar };
})();
