/* Conecta Territorio · núcleo: estado, utilidades, navegación y elementos comunes.
   Las pantallas viven en vistas.js y se registran en CT.V (HTML) y CT.A (acciones). */
(function () {
  'use strict';
  var CT = window.CT;
  var CLAVE = 'ct-demo-v2';

  /* ---------- Estado de la demo (se guarda en el navegador) ---------- */
  var BASE = {
    xp: 350,              // XP validado
    transito: 50,         // XP pendiente de que la mejora se compruebe
    racha: 4,
    misionHoy: false,
    maleta: ['t1', 't4', 't6', 't3'], maletaBase: 3,
    contactos: ['p10', 'p3', 'p4', 'p9', 'p11'], contactosBase: 7,
    apuntado: { r7: true },
    invitaciones: {},     // reto -> [persona]
    equipos: {},          // reto -> { ids: [], validado: bool }
    plazas: {},           // salida -> true
    hechas: 8,            // tareas completadas de la misión (de 12)
    sellos: ['bilbao', 'madrid', 'sevilla'],
    insignias: ['explorador', 'conector', 'validador'],
    retosNuevos: [],
    horas: 14
  };
  function copia(o) { return JSON.parse(JSON.stringify(o)); }
  function cargar() {
    var s = copia(BASE);
    try {
      var crudo = localStorage.getItem(CLAVE);
      if (crudo) { var g = JSON.parse(crudo); for (var k in g) { if (k in s) s[k] = g[k]; } }
    } catch (e) { /* sin almacenamiento: la demo funciona igual, pero no recuerda */ }
    return s;
  }
  CT.S = cargar();
  CT.guardar = function () { try { localStorage.setItem(CLAVE, JSON.stringify(CT.S)); } catch (e) { } };
  CT.reiniciar = function () { try { localStorage.removeItem(CLAVE); } catch (e) { } CT.S = copia(BASE); };

  /* ---------- Utilidades ---------- */
  var h = CT.h = {};
  h.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  h.plano = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  h.de = function (lista, id) { for (var i = 0; i < lista.length; i++) { if (lista[i].id === id) return lista[i]; } return null; };
  h.terr = function (id) { return h.de(CT.territorios, id); };
  h.persona = function (id) { return h.de(CT.personas, id); };
  h.retos = function () { return CT.S.retosNuevos.concat(CT.retos); };
  h.reto = function (id) { return h.de(h.retos(), id); };
  h.estado = function (id) { return h.de(CT.estados, id); };
  h.paso = function (id) { for (var i = 0; i < CT.estados.length; i++) { if (CT.estados[i].id === id) return i; } return 0; };
  h.pct = function (n, total) { return Math.round(100 * n / total); };

  h.nivel = function (xp) {
    var L = CT.niveles, i = 0;
    while (i < L.length - 1 && xp >= L[i + 1].min) i++;
    var sig = L[i + 1] || null;
    return { n: L[i].n, nombre: L[i].nombre, min: L[i].min, sig: sig, pct: sig ? Math.round(100 * (xp - L[i].min) / (sig.min - L[i].min)) : 100 };
  };

  var TONO = { 'Mantenimiento': 'a', 'Circulación': 'b', 'Estaciones': 'c', 'Personas y Formación': 'd', 'Sistemas': 'e', 'Seguridad': 'f', 'Servicios centrales': 'g' };
  h.avatar = function (p, cls) {
    var ini = p.nombre.split(' ').map(function (x) { return x.charAt(0); }).join('').slice(0, 2);
    return '<span class="avatar tono-' + (TONO[p.area] || 'g') + (cls ? ' ' + cls : '') + '" title="' + h.esc(p.nombre) + '">' + h.esc(ini) + '</span>';
  };
  h.avatares = function (ids, max) {
    max = max || 5;
    var out = ids.slice(0, max).map(function (id) { return h.avatar(h.persona(id), 'mini'); }).join('');
    if (ids.length > max) out += '<span class="avatar mini mas">+' + (ids.length - max) + '</span>';
    return '<span class="pila">' + out + '</span>';
  };
  h.icono = function (n, cls) { return '<span class="cromo ' + (cls || '') + '"><img src="assets/icon_' + n + '.jpg" alt="" loading="lazy"></span>'; };
  h.pillEstado = function (id) { var e = h.estado(id); return '<span class="estado" data-e="' + id + '"><i></i>' + h.esc(e.nombre) + '</span>'; };
  h.lugar = function (t) { return '<span class="lugar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>' + h.esc(t.nombre) + ' · ' + h.esc(t.region) + '</span>'; };
  h.medidor = function (v, cls) { return '<span class="medidor ' + (cls || '') + '"><i style="width:' + Math.max(0, Math.min(100, Math.round(v * 100))) + '%"></i></span>'; };
  h.anillo = function (pct, txt, cls) {
    var r = 26, c = 2 * Math.PI * r;
    return '<svg class="anillo ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true"><circle class="pista" cx="32" cy="32" r="' + r + '"/><circle class="arco" cx="32" cy="32" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - pct / 100)).toFixed(1) + '" transform="rotate(-90 32 32)"/><text x="32" y="38" text-anchor="middle">' + h.esc(txt) + '</text></svg>';
  };

  /* ---------- Navegación ---------- */
  var NAV = [
    ['', 'Inicio', 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z'],
    ['retos', 'Retos', 'M5 21V4m0 1h12l-2.5 4L17 13H5'],
    ['personas', 'Personas', 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-6 9a6 6 0 0 1 12 0m1-9.2A3 3 0 1 0 15.5 5m5.5 15a5.6 5.6 0 0 0-4-5.4'],
    ['misiones', 'Misiones', 'M6 20a2.2 2.2 0 1 0 0-4.4A2.2 2.2 0 0 0 6 20zm12-11.6A2.2 2.2 0 1 0 18 4a2.2 2.2 0 0 0 0 4.4zM8.2 17.8H14a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h5.8'],
    ['atlas', 'Atlas', 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14'],
    ['pasaporte', 'Pasaporte', 'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm5 9.5a2.8 2.8 0 1 0 0-5.600 2.8 2.800 0 0 0 0 5.600zM9 16.500h6'],
    ['liga', 'Liga', 'M8 4h8v5a4 4 0 0 1-8 0V4zm0 2H5a3 3 0 0 0 3 4m8-4h3a3 3 0 0 1-3 4m-4 3v4m-4 3h8'],

  ];
  CT.ruta = function () {
    var p = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    return { vista: p[0] || '', id: p[1] ? decodeURIComponent(p[1]) : '' };
  };
  CT.ir = function (hash) { if (location.hash === hash) CT.pintar(); else location.hash = hash; };

  function pintarChrome() {
    var r = CT.ruta(), S = CT.S, niv = h.nivel(S.xp), yo = h.persona(CT.yo);
    document.getElementById('nav').innerHTML = NAV.map(function (n) {
      return '<a href="#/' + n[0] + '"' + (r.vista === n[0] ? ' class="activo" aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + n[2] + '"/></svg><span>' + n[1] + '</span></a>';
    }).join('');
    document.getElementById('lado-pie').innerHTML =
      '<a class="mini-pasaporte" href="#/pasaporte">' + h.anillo(niv.pct, String(niv.n), 'oscuro') +
      '<span><b>' + h.esc(yo.nombre) + '</b><small>Nivel ' + niv.n + ' · ' + niv.nombre + '</small></span></a>' +
      '<button class="enlace-pie" data-act="reiniciar">Reiniciar la demo</button>';
    document.getElementById('barra-chips').innerHTML =
      '<a class="chip chip-racha" href="#/" data-tip="Días seguidos conectando territorios"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-.4-1.800-.4-1.800C17 11.500 18 13.500 18 15.500a6 6 0 0 1-12 0C6 10 11 8 12 3z"/></svg>' + S.racha + ' días</a>' +
      '<a class="chip chip-xp" href="#/pasaporte" data-tip="XP validado: mejoras comprobadas">' + S.xp + ' XP</a>' +
      (S.transito ? '<a class="chip chip-transito" href="#/pasaporte" data-tip="XP en tránsito: se valida cuando la mejora se comprueba">+' + S.transito + ' en tránsito</a>' : '');
  }
  CT.pintarChrome = pintarChrome;

  var ultimaClave = null;
  CT.pintar = function (sinScroll) {
    var r = CT.ruta(), vista = CT.V[r.vista] ? r.vista : '';
    pintarChrome();
    var main = document.getElementById('vista');
    main.innerHTML = '<div class="pagina pagina-' + (vista || 'inicio') + '">' + CT.V[vista](r.id) + '</div>';
    if (CT.despues[vista]) CT.despues[vista](r.id);
    /* En personas y atlas el id solo abre un panel: no se salta al principio */
    var clave = (vista === 'personas' || vista === 'atlas') ? vista : vista + '/' + r.id;
    if (!sinScroll && clave !== ultimaClave) window.scrollTo(0, 0);
    ultimaClave = clave;
    document.title = 'Conecta Territorio' + (vista ? ' · ' + NAV.filter(function (n) { return n[0] === vista; })[0][1] : '');
  };

  /* ---------- Avisos, ventanas y celebración ---------- */
  CT.aviso = function (texto, tipo) {
    var caja = document.getElementById('avisos'), el = document.createElement('div');
    el.className = 'aviso' + (tipo ? ' aviso-' + tipo : '');
    el.textContent = texto;
    while (caja.children.length >= 2) caja.removeChild(caja.firstChild);   /* nunca más de dos a la vez */
    caja.appendChild(el);
    setTimeout(function () { el.classList.add('fuera'); }, 3600);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 4100);
  };
  CT.modal = function (html, cls) {
    var capa = document.getElementById('capa-modal');
    capa.innerHTML = '<div class="velo ' + (cls === 'cajon' ? 'velo-cajon' : '') + '"><div class="modal ' + (cls || '') + '" role="dialog" aria-modal="true"><button class="cerrar" data-act="cerrar" aria-label="Cerrar">×</button>' + html + '</div></div>';
    document.body.classList.add('con-modal');
    document.getElementById('avisos').innerHTML = '';   /* un aviso anterior no debe tapar la ventana */
    var foco = capa.querySelector('input, select, textarea, .modal .btn, .cerrar');
    if (foco) foco.focus();
  };
  function vaciarCapa() {
    var capa = document.getElementById('capa-modal'), habia = !!capa.innerHTML;
    capa.innerHTML = '';
    document.body.classList.remove('con-modal');
    return habia;
  }
  CT.cerrar = function () {
    if (!vaciarCapa()) return;
    var r = CT.ruta();   /* la ficha de una persona es una ruta: al cerrarla se vuelve al directorio */
    if (r.vista === 'personas' && r.id) history.replaceState(null, '', '#/personas');
  };
  CT.confeti = function () {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var caja = document.createElement('div'), colores = ['#8cdc29', '#f5b915', '#0b744e', '#e8663a', '#fffdf7'];
    caja.className = 'confeti';
    for (var i = 0; i < 70; i++) {
      var p = document.createElement('i');
      p.style.left = (Math.random() * 100) + '%';
      p.style.background = colores[i % colores.length];
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.animationDuration = (1.6 + Math.random() * 1.2) + 's';
      p.style.transform = 'rotate(' + Math.round(Math.random() * 360) + 'deg)';
      caja.appendChild(p);
    }
    document.body.appendChild(caja);
    setTimeout(function () { if (caja.parentNode) caja.parentNode.removeChild(caja); }, 3400);
  };

  /* Suma XP validado y devuelve el nivel nuevo si se ha subido */
  CT.validarXP = function (xp) {
    var antes = h.nivel(CT.S.xp).n;
    CT.S.xp += xp;
    var ahora = h.nivel(CT.S.xp);
    CT.guardar();
    return ahora.n > antes ? ahora : null;
  };

  /* ---------- Buscador global ---------- */
  function buscar(q) {
    var caja = document.getElementById('resultados');
    q = h.plano(q.trim());
    if (q.length < 2) { caja.hidden = true; caja.innerHTML = ''; return; }
    var casa = function (txt) { return h.plano(txt).indexOf(q) >= 0; };
    var retos = h.retos().filter(function (r) { var t = h.terr(r.terr); return casa(r.titulo + ' ' + r.resumen + ' ' + r.necesita.join(' ') + ' ' + r.area + ' ' + t.nombre + ' ' + t.region); }).slice(0, 4);
    var pers = CT.personas.filter(function (p) { return p.id !== CT.yo && casa(p.nombre + ' ' + p.rol + ' ' + p.sabe.join(' ') + ' ' + p.area + ' ' + h.terr(p.terr).nombre); }).slice(0, 4);
    var terrs = CT.territorios.filter(function (t) { return casa(t.nombre + ' ' + t.region + ' ' + t.ensena); }).slice(0, 3);
    var out = '';
    if (retos.length) out += '<div class="res-grupo">Retos</div>' + retos.map(function (r) { return '<a href="#/retos/' + r.id + '"><b>' + h.esc(r.titulo) + '</b><small>' + h.esc(h.terr(r.terr).nombre) + ' · ' + h.esc(h.estado(r.estado).nombre) + '</small></a>'; }).join('');
    if (pers.length) out += '<div class="res-grupo">Personas que saben</div>' + pers.map(function (p) { return '<a href="#/personas/' + p.id + '">' + h.avatar(p, 'mini') + '<span><b>' + h.esc(p.nombre) + '</b><small>' + h.esc(p.sabe.join(' · ')) + '</small></span></a>'; }).join('');
    if (terrs.length) out += '<div class="res-grupo">Territorios</div>' + terrs.map(function (t) { return '<a href="#/atlas/' + t.id + '"><b>' + h.esc(t.nombre) + '</b><small>Enseña: ' + h.esc(t.ensena) + '</small></a>'; }).join('');
    caja.innerHTML = out || '<div class="res-vacio">Nada con ese texto. Prueba con «guardias», «nieve» o «Teruel», o <a href="#/retos" data-act="publicar">publica el reto</a>.</div>';
    caja.hidden = false;
  }

  /* ---------- Eventos ---------- */
  CT.V = {}; CT.A = {}; CT.despues = {};

  CT.A.cerrar = function () { CT.cerrar(); };
  CT.A.reiniciar = function () { CT.reiniciar(); CT.cerrar(); CT.ir('#/'); CT.pintar(); CT.aviso('Demo reiniciada: todo vuelve al punto de partida.'); };

  function iniciar() {

    window.addEventListener('hashchange', function () { vaciarCapa(); CT.pintar(); });

    document.addEventListener('click', function (ev) {
      var velo = ev.target.classList && ev.target.classList.contains('velo');
      if (velo) { CT.cerrar(); return; }
      var el = ev.target.closest('[data-act]');
      if (!el) return;
      var f = CT.A[el.getAttribute('data-act')];
      if (f) { if (el.tagName === 'A' && el.getAttribute('data-nav') !== 'si') ev.preventDefault(); f(el, ev); }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { CT.cerrar(); document.getElementById('resultados').hidden = true; return; }
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('[data-act][tabindex]')) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    });

    var campo = document.getElementById('buscar'), res = document.getElementById('resultados');
    campo.addEventListener('input', function () { buscar(campo.value); });
    campo.addEventListener('focus', function () { buscar(campo.value); });
    campo.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { var a = res.querySelector('a'); if (a) { location.hash = a.getAttribute('href'); campo.value = ''; res.hidden = true; campo.blur(); } }
    });
    document.addEventListener('click', function (ev) {
      if (!ev.target.closest('.buscador')) res.hidden = true;
      else if (ev.target.closest('.resultados a')) { campo.value = ''; res.hidden = true; }
    });

    /* Globo de ayuda para [data-tip] */
    var tip = document.getElementById('tip');
    function muestra(el, x, y) {
      tip.textContent = el.getAttribute('data-tip');
      tip.hidden = false;
      var w = tip.offsetWidth, hh = tip.offsetHeight;
      tip.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2)) + 'px';
      tip.style.top = Math.max(8, y - hh - 14) + 'px';
    }
    document.addEventListener('pointermove', function (ev) {
      var el = ev.target.closest && ev.target.closest('[data-tip]');
      if (el) muestra(el, ev.clientX, ev.clientY); else tip.hidden = true;
    });
    document.addEventListener('focusin', function (ev) {
      var el = ev.target.closest && ev.target.closest('[data-tip]');
      if (el) { var b = el.getBoundingClientRect(); muestra(el, b.left + b.width / 2, b.top); }
    });
    document.addEventListener('focusout', function () { tip.hidden = true; });
    window.addEventListener('scroll', function () { tip.hidden = true; }, true);

    CT.pintar();
  }
  document.addEventListener('DOMContentLoaded', iniciar);
})();
