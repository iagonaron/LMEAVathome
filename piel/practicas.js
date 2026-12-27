/* LM at home · ACCESO DE PRÁCTICAS (SEGURIDAD, 27-dic-2026 · decisión 760 · lo pide Iago)
   Quien está en la lista de prácticas de Supabase (suite_practicas) entra en GE y en GP con su nombre y su contraseña, hasta su fecha.
   Dentro es una INVITADA: sin tareas, campana, soluciones ni botones del profesor. En GP, además, ve todas las medallas descubiertas y
   cada portal abierto entero. La primera vez elige ella la contraseña, con un código de alta de un solo uso. En cada visita se pregunta a la nube si sigue activa.
   Aquí no hay nombres ni claves. Quitarlo: borrar en los index de GE y GP lo marcado «PRÁCTICAS». */
(function () {
  'use strict';
  if (window.LMPracticas) return;
  var P = window.LM_PASE || {}, K = 'lm_practicas', GP = P.curso === '2gp', URL_SB = 'https://woiptkyrxkbpnvioypit.supabase.co/rest/v1/rpc/', yo = null, fin = false;
  function hoy() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function borrar() { yo = null; try { localStorage.removeItem(K); } catch (e) {} }
  try { yo = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
  if (yo && !(yo.id && /^\d{4}-\d\d-\d\d$/.test(yo.hasta || ''))) borrar();
  if (yo && hoy() > yo.hasta) { borrar(); fin = true; }
  async function rpc(fn, args) {
    try {
      var k = typeof SB_ANON !== 'undefined' ? SB_ANON : window.LM_PRACT_KEY;
      var r = await fetch(URL_SB + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: k, Authorization: 'Bearer ' + k }, body: JSON.stringify(args) });
      return r.ok ? await r.json() : { ok: false, error: 'red' };
    } catch (e) { return { ok: false, error: 'red' }; }
  }
  /* sin conexión manda la fecha guardada; si la nube dice que ya no, fuera en el acto */
  async function comprobar() { if (!yo) return; var r = await rpc('suite_practicas_sigue', { p_cuenta_id: yo.id }); if (r && r.ok && r.activa === false) salir(); }
  function salir() { borrar(); try { sessionStorage.removeItem(GP ? 'lmpro_gate_dentro' : 'lmeav_gate_dentro'); localStorage.removeItem('lm_puerta'); } catch (e) {} location.reload(); }
  /* cada portal temático, entero: es la misma dirección que usa un alumno que ya lo ha visto todo en clase (sin nada del profesor) */
  function direccion(u) { return yo && /^https:\/\/([a-z]+\.)?gp\.lmathome\.es\//.test(String(u)) ? String(u).split('#')[0] + '#cu=' + yo.id + '&dias=1.2.3.4.5' : u; }
  var $ = function (i) { return document.getElementById(i); };
  function css() {
    if ($('lm-pr-css')) return; var s = document.createElement('style'); s.id = 'lm-pr-css';
    s.textContent = 'html.lm-pr-on #portal-welcome{display:inline-flex!important}html.lm-pr-on #portal-welcome>*:not(#lm-pr){display:none!important}#lm-pr{display:inline-flex;align-items:center;gap:6px}#lm-pr .pw-nombre{color:var(--ink,#fff);font-weight:800}';
    document.head.appendChild(s);
  }
  function saludo() {
    var w = $('portal-welcome'); if (!w || !yo) return; css(); document.documentElement.classList.add('lm-pr-on'); if ($('lm-pr')) return;
    var l = document.createElement('span'); l.className = 'pw-linea'; l.id = 'lm-pr';
    l.innerHTML = '<span class="pw-hi">Hola,</span><span class="pw-nombre"></span><button type="button" class="pw-salir" title="Cerrar la sesión de prácticas en este aparato">⎋ Salir</button>';
    l.querySelector('.pw-nombre').textContent = String(yo.nombre || '').split(' ')[0]; l.querySelector('button').onclick = salir; w.insertBefore(l, w.firstChild);
  }
  function puerta() {
    var f = $('alumnoForm'), c = $('paseCodigo'); if (!f || !c || $('lmPrForm')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'gate-linkbtn gate-linkbtn2'; b.id = 'lmPrBtn'; b.textContent = 'Alumnado de prácticas'; c.appendChild(b);
    var d = document.createElement('div'); d.id = 'lmPrForm'; d.style.display = 'none';
    d.innerHTML = '<p class="gate-mini" id="lmPrTxt" style="text-align:center;margin:0 0 10px">Acceso para el alumnado de prácticas.</p>'
      + '<input class="gate-input txt" id="lmPrNom" type="text" placeholder="Nombre" autocomplete="username" autocapitalize="words" spellcheck="false">'
      + '<input class="gate-input" id="lmPrPass" type="password" placeholder="Contraseña" autocomplete="current-password">'
      + '<div id="lmPrNueva" style="display:none"><input class="gate-input" id="lmPrPass2" type="password" placeholder="Repite la contraseña" autocomplete="new-password" style="margin-top:10px"><input class="gate-input" id="lmPrCod" type="text" placeholder="Código de alta" autocomplete="off" autocapitalize="characters" spellcheck="false" style="margin-top:10px">'
      + '<label class="gate-remember" style="justify-content:flex-start;align-items:flex-start;text-align:left;gap:8px;line-height:1.35"><input type="checkbox" id="lmPrOk" style="margin-top:2px;flex:0 0 auto"><span>He leído y acepto la <a href="politica-privacidad.html" target="_blank" rel="noopener" style="color:var(--accent,#5b9dff);font-weight:700">política de privacidad</a>.</span></label></div>'
      + '<button type="button" class="gate-go" id="lmPrGo">Entrar</button><div class="gate-err" id="lmPrErr"></div>'
      + '<button type="button" class="gate-linkbtn gate-linkbtn2" id="lmPrVolver">Volver al código del curso</button>';
    f.appendChild(d);
    var ver = function (on) { d.style.display = on ? '' : 'none'; c.style.display = on ? 'none' : ''; if (on) $('lmPrNom').focus({ preventScroll: true }); };
    b.onclick = function () { ver(true); }; $('lmPrVolver').onclick = function () { ver(false); }; $('lmPrGo').onclick = entrar;
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.stopPropagation(); entrar(); } });
    if (fin) { ver(true); $('lmPrErr').textContent = 'Tu acceso de prácticas ha terminado.'; }
  }
  var nueva = false, ocupado = false;
  async function entrar() {
    var err = $('lmPrErr'), n = $('lmPrNom').value.trim(), p = $('lmPrPass').value; err.textContent = ''; if (ocupado) return;
    if (!n || !p) { err.textContent = 'Escribe tu nombre y tu contraseña.'; return; }
    if (nueva) {
      if (!$('lmPrCod').value.trim()) { err.textContent = 'Escribe el código de alta que te ha dado Iago.'; return; }
      if (p.length < 8) { err.textContent = 'La contraseña, de 8 caracteres o más.'; return; }
      if (p !== $('lmPrPass2').value) { err.textContent = 'Las dos contraseñas no coinciden.'; return; }
      if (!$('lmPrOk').checked) { err.textContent = 'Falta aceptar la política de privacidad.'; return; }
    }
    ocupado = true; $('lmPrGo').disabled = true; $('lmPrGo').textContent = 'Entrando…';
    var r = await rpc('suite_practicas_entrar', { p_nombre: n, p_pass: p, p_codigo: nueva ? $('lmPrCod').value : null });
    ocupado = false; $('lmPrGo').disabled = false; $('lmPrGo').textContent = 'Entrar';
    if (r && r.ok) {
      yo = { id: r.id, nombre: r.nombre, hasta: r.hasta }; try { localStorage.setItem(K, JSON.stringify(yo)); localStorage.setItem('lm_puerta', 'alumno'); } catch (e) {}
      try { window.LMPase.quitar(); document.body.classList.remove('lm-pase'); } catch (e) {}
      saludo(); window.unlockGateAlumno(null); return;
    }
    if (r && r.error === 'primera_vez') { nueva = true; $('lmPrNueva').style.display = ''; $('lmPrTxt').textContent = 'Es tu primera vez: elige tu contraseña (8 caracteres o más), repítela y escribe el código de alta que te ha dado Iago.'; $('lmPrPass2').focus(); return; }
    err.textContent = r && r.error === 'terminado' ? 'Tu acceso de prácticas ha terminado.' : r && r.error === 'codigo' ? 'Ese código de alta no es correcto.' : r && r.error === 'demasiados_intentos' ? 'Demasiados intentos. Espera 15 minutos.' : r && r.error === 'red' ? 'No hay conexión. Inténtalo de nuevo.' : 'El nombre o la contraseña no son correctos.';
  }
  var t = 0, iv = setInterval(function () { try { if (yo) saludo(); else puerta(); } catch (e) {} if (++t > 240) clearInterval(iv); }, 250);
  window.LMPracticas = { yo: function () { return yo; }, comprobar: comprobar, salir: salir, direccion: direccion };
})();
