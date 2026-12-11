import { openStore } from './store.js?v=21';
import { FRUITS, fruitById, fruitSVG, MAX_PEOPLE } from './fruits.js?v=21';
import { AVATARS, avatarById, avatarSVG } from './avatars.js?v=21';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CURRENCIES = ['COP', 'MXN', 'USD', 'PEN', 'CLP', 'ARS', 'BOB', 'GTQ', 'EUR'];
const money = (n, cur) => { try { return new Intl.NumberFormat('es', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n); } catch { return `${n} ${cur}`; } };
const fmtDate = ms => new Date(ms).toLocaleString('es', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const nameKey = s => s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const wait = ms => new Promise(r => setTimeout(r, ms));
const uerr = m => Object.assign(new Error(m), { user: true });

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3200);
}

function badge(fruitId, cls = '') {
  const f = fruitById(fruitId);
  if (!f) return `<span class="badge empty ${cls}" aria-hidden="true"></span>`;
  return `<span class="badge ${cls}" style="--c:${f.color}" title="${esc(f.name)}">${fruitSVG(fruitId)}</span>`;
}
function avatar(id, cls = '') {
  const a = avatarById(id) || AVATARS[0];
  return `<span class="avatar ${cls}" style="--c:${a.bg}" title="${esc(a.name)}">${avatarSVG(a.id)}</span>`;
}
const fname = id => fruitById(id)?.name || '?';
const GIFT = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#5b3a5e" stroke-width="2.5" stroke-linejoin="round"><rect x="8" y="20" width="32" height="22" rx="4" fill="#fff"/><rect x="5" y="13" width="38" height="9" rx="3" fill="#ffb3cb"/><path d="M24 13v29" stroke="#ff9bbd" stroke-width="5"/><path d="M24 13c-4-8-13-7-10-1 2 3 10 1 10 1zm0 0c4-8 13-7 10-1-2 3-10 1-10 1z" fill="#c9b8f5"/></g></svg>`;

function parts(ms) {
  let s = Math.max(0, Math.floor((ms - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  return { d, h, m, s };
}
const pad = n => String(n).padStart(2, '0');
const localInput = ms => { const d = new Date(ms); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
function shortLeft(ms) { const { d, h, m } = parts(ms); return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`; }
function cdHTML(ms) {
  const p = parts(ms);
  return [['d', 'días'], ['h', 'horas'], ['m', 'min'], ['s', 'seg']]
    .map(([k, l]) => `<div class="cdbox"><b data-cd="${k}">${k === 'd' ? p.d : pad(p[k])}</b><span>${l}</span></div>`).join('');
}
function updateCd(ms) {
  const p = parts(ms);
  document.querySelectorAll('[data-cd]').forEach(el => { const k = el.dataset.cd; el.textContent = k === 'd' ? p.d : pad(p[k]); });
}

function shrinkImage(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 640 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      res(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => rej(new Error('No se pudo leer la imagen.'));
    img.src = URL.createObjectURL(file);
  });
}
function cleanUrl(u) {
  u = (u || '').trim(); if (!u) return '';
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try { return new URL(u).href; } catch { return ''; }
}

let store, me = null, cleanup = [], cornerAction = null, revealing = false, tok = 0;
const onLeave = f => cleanup.push(f);

/* ---------- Esquina y menú ---------- */
function setCorner(fruitId) {
  const b = $('#me');
  if (!me) { b.hidden = true; return; }
  b.hidden = false;
  const label = fruitId ? `En esta sala eres ${fname(fruitId)}` : 'Mi perfil';
  b.innerHTML = fruitId ? badge(fruitId, 'corner') : avatar(me.avatar, 'corner');
  b.title = label; b.setAttribute('aria-label', label);
  b.classList.toggle('isfruit', !!fruitId);
}
function setNav(tab) {
  document.querySelectorAll('#tabbar a').forEach(a => {
    if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

/* ---------- Revelar fruta ---------- */
async function revealJoin(code) {
  const d = $('#reveal');
  d.innerHTML = `<div class="reveal"><p class="muted" style="margin:0">¿Qué fruta soy?</p><span class="rv">${badge(FRUITS[0].id, 'big spin')}</span><h2 class="rvn">Buscando tu fruta…</h2></div>`;
  d.oncancel = e => e.preventDefault();
  d.showModal();
  revealing = true;
  const rv = $('.rv', d);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timer = reduce ? null : setInterval(() => { rv.innerHTML = badge(FRUITS[Math.floor(Math.random() * FRUITS.length)].id, 'big spin'); }, 90);
  const started = Date.now();
  try {
    const fruit = await store.join(code, me);
    await wait(Math.max(0, (reduce ? 300 : 1800) - (Date.now() - started)));
    clearInterval(timer);
    rv.innerHTML = badge(fruit, 'big land');
    $('.rvn', d).textContent = `¡Eres ${fname(fruit)}!`;
    await wait(1900);
    return fruit;
  } finally { clearInterval(timer); revealing = false; d.close(); }
}

async function joinFlow(code, errEl, btn) {
  errEl.textContent = '';
  if (btn) btn.disabled = true;
  try {
    if (!/^[A-Z0-9]{6}$/.test(code)) throw uerr('El código tiene 6 letras o números.');
    const room = await store.getRoom(code);
    if (!room) throw uerr('No existe una sala con ese código.');
    if (!room.users?.[me.uid] && room.host !== me.uid) {
      if (room.status === 'drawn' || Date.now() >= room.deadline) throw uerr('Esta sala ya cerró: se acabó el tiempo y ya nadie más puede entrar.');
      if ((room.taken || []).length >= room.max) throw uerr('La sala está llena.');
      await revealJoin(code);
    }
    location.hash = `#/sala/${code}`;
  } catch (e) { errEl.textContent = e.user ? e.message : 'Algo falló, intenta otra vez.'; console.error(e); }
  if (btn) btn.disabled = false;
}

/* ---------- Iniciar sesión ---------- */
function viewAuth() {
  $('#tabbar').hidden = true; setCorner();
  app.innerHTML = `<section class="auth">
    <div class="authart" aria-hidden="true">${['fresa', 'pina', 'uva', 'sandia', 'kiwi'].map((id, i) => `<span class="float" style="animation-delay:${i * -0.6}s">${badge(id)}</span>`).join('')}</div>
    <h1>Fruta secreta</h1>
    <p class="muted">El amigo secreto donde cada quien es una fruta.</p>
    <div class="card authcard">
      <div class="seg" role="tablist">
        <button type="button" role="tab" data-m="in" aria-selected="true">Entrar</button>
        <button type="button" role="tab" data-m="up" aria-selected="false">Crear cuenta</button>
      </div>
      <form id="auth" novalidate>
        <div id="fname" hidden><label for="aname">Tu nombre o como te dicen tus amigos</label><input id="aname" maxlength="40" autocomplete="name" placeholder="ej. Caro, Juanes, Pao…"></div>
        <label for="auser">Usuario</label>
        <input id="auser" maxlength="30" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ej. Fresita :3">
        <label for="apass">Contraseña</label>
        <input id="apass" type="password" autocomplete="current-password">
        <div id="fpass2" hidden><label for="apass2">Repite tu contraseña</label><input id="apass2" type="password" autocomplete="new-password"></div>
        <p class="muted small" id="ahint" hidden>La contraseña puede ser la que quieras, mínimo 4 caracteres. Te daremos una fotito de perfil al azar y luego la puedes cambiar.</p>
        <div class="actions"><button id="ago" class="wide">Entrar</button></div>
        <p class="err" id="aerr"></p>
      </form>
    </div>
  </section>`;
  let mode = 'in';
  const setMode = m => {
    mode = m;
    app.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-selected', b.dataset.m === m));
    $('#fname').hidden = $('#fpass2').hidden = $('#ahint').hidden = m !== 'up';
    $('#ago').textContent = m === 'up' ? 'Crear mi cuenta' : 'Entrar';
    $('#apass').autocomplete = m === 'up' ? 'new-password' : 'current-password';
    $('#aerr').textContent = '';
  };
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
  $('#auth').onsubmit = async e => {
    e.preventDefault();
    const btn = $('#ago'); btn.disabled = true; $('#aerr').textContent = '';
    const username = $('#auser').value, password = $('#apass').value;
    try {
      if (!username.trim() || !password) throw uerr('Escribe tu usuario y contraseña.');
      if (mode === 'up' && password.length < 4) throw uerr('La contraseña debe tener al menos 4 caracteres.');
      if (mode === 'up' && password !== $('#apass2').value) throw uerr('Las contraseñas no coinciden. Escríbela igual las 2 veces.');
      if (mode === 'up') { await store.signUp({ username, name: $('#aname').value, password }); toast('¡Cuenta creada! Te tocó una fotito al azar.'); }
      else await store.signIn({ username, password });
    } catch (err) { $('#aerr').textContent = err.user ? err.message : 'Algo falló, intenta otra vez.'; console.error(err); btn.disabled = false; }
  };
}

/* ---------- Mis salas ---------- */
async function viewSalas() {
  const t = tok;
  setNav('salas'); setCorner();
  app.innerHTML = `<section class="page">
    <form class="card addcode" id="join">
      <h2>Agregar código</h2>
      <p class="muted small">¿Te invitaron? Escribe el código de la sala para descubrir tu fruta.</p>
      <div class="inline">
        <input id="jcode" maxlength="6" autocomplete="off" placeholder="K7PQ2M" aria-label="Código de la sala" class="codein">
        <button>Unirme</button>
      </div>
      <p class="err" id="jerr"></p>
    </form>
    <h2 class="sect">Mis amigos secretos</h2>
    <div class="rooms" id="rooms"><p class="loading">Cargando tus salas…</p></div>
  </section>`;
  $('#jcode').oninput = e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  $('#join').onsubmit = e => { e.preventDefault(); joinFlow($('#jcode').value.trim().toUpperCase(), $('#jerr'), e.submitter); };

  let list;
  try { list = await store.myRooms(me.uid); } catch (e) { console.error(e); list = null; }
  if (t !== tok) return;
  const box = $('#rooms');
  if (!list) { box.innerHTML = '<p class="empty-note">No se pudieron cargar tus salas. Revisa tu conexión.</p>'; return; }
  if (!list.length) {
    box.innerHTML = `<div class="card center emptyrooms">
      <div class="authart" aria-hidden="true">${['cereza', 'mango', 'coco'].map(id => badge(id)).join('')}</div>
      <h3>Aún no estás en ningún amigo secreto</h3>
      <p class="muted small">Agrega un código de arriba o crea tu propia sala.</p>
      <a class="btn mint" href="#/crear">Crear una sala</a></div>`;
    return;
  }
  box.innerHTML = list.map(l => {
    const r = l.room, fruit = r.users?.[me.uid], host = r.host === me.uid;
    const st = r.status === 'drawn' ? (fruit ? '¡Ya puedes ver tu fruta secreta!' : 'Sorteo hecho')
      : Date.now() >= r.deadline ? 'Sorteando…' : `Sorteo en ${shortLeft(r.deadline)}`;
    return `<a class="roomitem" href="#/sala/${esc(l.code)}">
      ${fruit ? badge(fruit) : `<span class="badge giftb">${GIFT}</span>`}
      <span class="ri"><b class="rname">${esc(r.name)}</b>
        <span class="ritags"><span class="tag ${host ? 'host' : 'guest'}">${host ? 'Creador' : 'Invitado'}</span><span class="small muted">${st}</span></span>
      </span>
      <span class="chev" aria-hidden="true">›</span></a>`;
  }).join('');
}

/* ---------- Crear sala ---------- */
function viewCrear() {
  setNav('crear'); setCorner();
  const def = new Date(); def.setDate(def.getDate() + 7); def.setHours(18, 0, 0, 0);
  const local = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  app.innerHTML = `<section class="page">
    <form class="card t-lav" id="create">
      <h2>Crear una sala</h2>
      <p class="muted small">Pon las reglas del intercambio. Luego compartes el código con tus amigos.</p>
      <label for="cname">Nombre del intercambio</label>
      <input id="cname" maxlength="60" placeholder="Navidad de la oficina" required>
      <div class="row">
        <div><label for="cmax">Máximo de frutas (hasta ${MAX_PEOPLE})</label><input id="cmax" type="number" min="3" max="${MAX_PEOPLE}" value="20" required></div>
        <div><label for="cdate">Fecha y hora del sorteo</label><input id="cdate" type="datetime-local" value="${local(def)}" min="${local(new Date())}" required></div>
      </div>
      <div class="row">
        <div><label for="cbudget">Tope del regalo</label><input id="cbudget" type="number" min="0" step="1" value="500" required></div>
        <div><label for="ccur">Moneda</label><select id="ccur">${CURRENCIES.map(c => `<option>${c}</option>`).join('')}</select></div>
      </div>
      <label class="check"><input type="checkbox" id="cplay" checked> Yo también participo (me toca una fruta)</label>
      <p class="muted small">Hasta esa fecha se pueden unir las frutas. Cuando se acabe el tiempo ya nadie más puede entrar y el sorteo se hace solo, sin que a nadie le toque su propia fruta.</p>
      <div class="actions"><button class="wide">Crear sala</button></div>
      <p class="err" id="cerr"></p>
    </form>
  </section>`;
  $('#create').onsubmit = async e => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true; $('#cerr').textContent = '';
    try {
      const deadline = new Date($('#cdate').value).getTime();
      if (!(deadline > Date.now())) throw uerr('La fecha del sorteo debe ser en el futuro.');
      const max = Math.min(MAX_PEOPLE, Math.max(3, parseInt($('#cmax').value, 10) || 3));
      const code = await store.createRoom(me, {
        name: $('#cname').value.trim(), max, deadline,
        budget: Math.max(0, Number($('#cbudget').value) || 0), currency: $('#ccur').value,
      });
      if ($('#cplay').checked) await revealJoin(code).catch(err => console.error(err));
      location.hash = `#/sala/${code}`;
      toast('Sala creada. ¡Comparte el código!');
    } catch (err) { $('#cerr').textContent = err.user ? err.message : 'No se pudo crear la sala.'; console.error(err); btn.disabled = false; }
  };
}

/* ---------- Perfil ---------- */
function viewPerfil() {
  setNav('perfil'); setCorner();
  app.innerHTML = `<section class="page">
    <form class="card profile" id="pform">
      <div class="phead"><span id="pav">${avatar(me.avatar, 'xl')}</span>
        <div><h2 id="pname">${esc(me.name)}</h2><p class="muted" style="margin:0">@${esc(me.username)}${me.tag ? ` <span class="tagid">#${esc(me.tag)}</span>` : ''}</p>
          ${me.tag ? `<button type="button" class="link" id="copyid" style="padding:0">Copiar mi id</button>` : ''}</div></div>
      <label for="pn">Tu nombre o como te dicen tus amigos</label>
      <input id="pn" maxlength="40" value="${esc(me.name)}" required>
      <fieldset class="avgrid"><legend>Escoge tu fotito</legend>
        ${AVATARS.map(a => `<label class="avopt"><input type="radio" name="av" value="${a.id}" ${a.id === me.avatar ? 'checked' : ''}>${avatar(a.id)}<span>${esc(a.name)}</span></label>`).join('')}
      </fieldset>
      <div class="actions"><button class="wide">Guardar cambios</button></div>
      <p class="err" id="perr"></p>
    </form>
    <div class="card center"><button type="button" class="ghost" id="logout">Cerrar sesión</button></div>
  </section>`;
  const form = $('#pform');
  form.onchange = () => { const v = form.av.value; if (v) $('#pav').innerHTML = avatar(v, 'xl'); };
  $('#pn').oninput = e => { $('#pname').textContent = e.target.value || me.name; };
  form.onsubmit = async e => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true; $('#perr').textContent = '';
    const name = $('#pn').value.trim(), av = form.av.value || me.avatar;
    try {
      await store.saveProfile(me.uid, { name, avatar: av });
      me = { ...me, name, avatar: av }; setCorner(); toast('¡Perfil guardado!');
    } catch (err) { $('#perr').textContent = 'No se pudo guardar.'; console.error(err); }
    btn.disabled = false;
  };
  $('#logout').onclick = () => store.signOut();
  const cid = $('#copyid');
  if (cid) cid.onclick = async () => {
    try { await navigator.clipboard.writeText(`#${me.tag}`); toast(`Copiado: #${me.tag}`); } catch { toast(`Tu id es #${me.tag}`); }
  };
}

/* ---------- Sala ---------- */
function viewRoom(code) {
  setNav('salas');
  const S = { data: null, tab: 'inicio', key: '', editing: null, newImg: undefined, drawTried: false, sure: null, drawSure: false, closed: null };
  app.innerHTML = '<p class="loading">Abriendo la sala…</p>';
  setCorner();

  onLeave(store.watchRoom(code, data => {
    if (data.error && !data.room) { app.innerHTML = `<section class="page"><div class="card center"><h2>No se pudo abrir la sala</h2><p class="muted">${esc(data.error)}</p><a class="btn" href="#/">Volver</a></div></section>`; S.key = ''; return; }
    if (!data.room) { app.innerHTML = `<section class="page"><div class="card center"><h2>Esa sala no existe</h2><p class="muted">Revisa el código.</p><a class="btn" href="#/">Volver</a></div></section>`; S.key = ''; return; }
    // Si quien creó la sala la reabrió con otra fecha, el sorteo se puede volver a hacer.
    if (data.room.status !== 'drawn' && Date.now() < data.room.deadline) S.drawTried = false;
    S.data = data; maybeDraw(); render();
  }));
  const timer = setInterval(() => {
    if (!S.data?.room) return;
    updateCd(S.data.room.deadline);
    if ((Date.now() >= S.data.room.deadline) !== S.closed) { maybeDraw(); render(); }
  }, 1000);
  onLeave(() => clearInterval(timer));

  const my = () => S.data.room.users?.[me.uid] || null;
  const isHost = () => S.data.room.host === me.uid;
  const byFruit = id => S.data.wishes.filter(w => w.fruit === id).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

  function maybeDraw() {
    const r = S.data.room;
    if (r.status === 'drawn' || Date.now() < r.deadline || S.drawTried) return;
    if ((r.taken || []).length < 2 || (!my() && !isHost())) return;
    S.drawTried = true;
    store.draw(code).catch(e => console.error(e));
  }

  function render() {
    if (revealing || !S.data) return;
    const r = S.data.room, fruit = my(), host = isHost();
    S.closed = Date.now() >= r.deadline;
    setCorner(fruit);
    cornerAction = fruit ? () => setTab('lista') : null;
    if ((S.tab === 'lista' && !fruit) || (S.tab === 'gente' && !host)) S.tab = 'inicio';
    const key = [S.tab, fruit, r.status, S.closed, host, r.deadline, r.max].join('|');
    if (key !== S.key) { S.key = key; skeleton(); }
    paint();
  }
  function setTab(t) { if (S.tab === t) return; S.tab = t; render(); window.scrollTo(0, 0); }

  function skeleton() {
    const r = S.data.room, fruit = my(), host = isHost();
    if (!fruit && !host) {
      app.innerHTML = `<section class="page"><div class="card center outsider" id="out"></div></section>`;
      return;
    }
    const tabs = [['inicio', 'Inicio'], fruit && ['lista', 'Mi lista'], ['frutas', 'Frutas'], host && ['gente', 'Participantes']].filter(Boolean);
    const panes = {
      inicio: `<div id="hero"></div><div id="info"></div>`,
      lista: `<div class="card mefruit" id="mefruit"></div>
        <div class="card"><h2>Mi lista de deseos</h2>
          <p class="muted small">Agrega todas las opciones que quieras; así quien te regale tiene de dónde escoger. Tope: <b>${esc(money(r.budget, r.currency))}</b>.</p>
          <div class="wishes" id="mylist"></div></div>
        <form class="card t-pink" id="wform">
          <h3 id="wtitle">Agregar un regalo</h3>
          <label for="wname">¿Qué te gustaría?</label><input id="wname" maxlength="80" placeholder="Ej. Taza de gatito" required>
          <label for="wdesc">Descripción <span class="muted">(color, talla, modelo…)</span></label><textarea id="wdesc" maxlength="500"></textarea>
          <label for="wurl">Enlace de referencia <span class="muted">(opcional)</span></label><input id="wurl" type="text" inputmode="url" autocomplete="off" placeholder="https://…">
          <label for="wimg">Imagen de referencia <span class="muted">(opcional)</span></label><input id="wimg" type="file" accept="image/*">
          <div id="wprev"></div>
          <div class="actions"><button id="wsave">Guardar regalo</button><button type="button" class="ghost" id="wcancel" hidden>Cancelar edición</button></div>
          <p class="err" id="werr"></p>
        </form>`,
      frutas: `<div class="allhead"><h2>Lo que piden las frutas</h2><input id="q" type="search" placeholder="Buscar una fruta…" aria-label="Buscar una fruta"></div><div class="fruits" id="all"></div>`,
      gente: `<div class="card"><h2>Participantes</h2><p class="muted small">${fruit ? 'Como tú también juegas, no ves quién es cada fruta, para que no sepas a quién le regalas. Puedes quitar frutas antes del sorteo.' : 'Como no juegas, puedes ver quién es cada fruta. Puedes quitar frutas antes del sorteo.'}</p><div id="plist"></div></div><div class="card" id="drawbox"></div>
        <form class="card t-mint" id="rset">
          <h3>Más tiempo o más personas</h3>
          <p class="muted small" style="margin:0">Cambia la fecha del sorteo o el máximo de frutas. Al guardar, la sala se vuelve a abrir para que entren más personas con el mismo código, y el sorteo se revuelve otra vez en la nueva fecha.</p>
          <div class="row">
            <div><label for="sdate">Nueva fecha y hora del sorteo</label><input id="sdate" type="datetime-local" value="${localInput(Math.max(r.deadline, Date.now() + 86400000))}" required></div>
            <div><label for="smax">Máximo de frutas</label><input id="smax" type="number" min="${Math.max(2, (r.taken || []).length)}" max="${MAX_PEOPLE}" value="${r.max}" required></div>
          </div>
          <div class="actions"><button class="mint">Guardar y reabrir</button></div>
          <p class="err" id="serr"></p>
        </form>`,
    };
    app.innerHTML = `<section class="page">
      <div class="roomhead"><a href="#/" class="back">‹ Mis salas</a><h1 class="rtitle">${esc(r.name)}</h1><div class="chips" id="chips"></div></div>
      <div class="seg roomtabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${l}</button>`).join('')}</div>
      <div id="pane">${panes[S.tab]}</div>
    </section>
    <dialog id="zoom"><img alt="Imagen de referencia"></dialog>`;
    bind();
  }

  function wishHTML(w, own) {
    const url = cleanUrl(w.url);
    return `<div class="wish">
      ${w.img ? `<img src="${esc(w.img)}" alt="${esc(w.title)}" data-zoom>` : `<span class="noimg">${GIFT}</span>`}
      <div><h4>${esc(w.title)}</h4>
        ${w.desc ? `<p>${esc(w.desc)}</p>` : ''}
        ${url ? `<p><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Ver referencia ↗</a></p>` : ''}
        ${own ? `<div class="mini"><button type="button" class="ghost" data-edit="${esc(w.id)}">Editar</button><button type="button" class="ghost" data-del="${esc(w.id)}">Borrar</button></div>` : ''}
      </div></div>`;
  }

  function paint() {
    const { room: r, members } = S.data;
    const fruit = my(), host = isHost(), taken = r.taken || [], drawn = r.status === 'drawn', closed = S.closed;

    if (!fruit && !host) {
      const full = taken.length >= r.max;
      $('#out').innerHTML = `<div class="authart" aria-hidden="true">${['fresa', 'uva', 'pina'].map(id => badge(id)).join('')}</div>
        <p class="muted" style="margin:0">Te invitaron a</p><h1 class="rtitle">${esc(r.name)}</h1>
        <div class="chips center"><span class="chip pk">Tope ${esc(money(r.budget, r.currency))}</span><span class="chip lv">${taken.length}/${r.max} frutas</span></div>
        ${drawn || closed ? `<h3>Esta sala ya cerró</h3><p class="muted">Se acabó el tiempo y ya nadie más puede entrar.</p>`
          : full ? `<h3>La sala está llena</h3><p class="muted">Ya no quedan lugares.</p>`
          : `<p class="muted">Cierra en ${esc(shortLeft(r.deadline))}. Al entrar te tocará una fruta al azar.</p>
             <div class="actions center"><button id="joinbtn">¿Qué fruta soy?</button></div><p class="err" id="oerr"></p>`}
        <p><a href="#/">Volver a mis salas</a></p>`;
      const jb = $('#joinbtn');
      if (jb) jb.onclick = async () => {
        jb.disabled = true;
        try { await revealJoin(code); S.key = ''; render(); }
        catch (e) { render(); const o = $('#oerr'); if (o) o.textContent = e.user ? e.message : 'Algo falló, intenta otra vez.'; console.error(e); }
      };
      return;
    }

    $('#chips').innerHTML = `<span class="chip pk">Tope ${esc(money(r.budget, r.currency))}</span><span class="chip lv">${taken.length}/${r.max} frutas</span>
      ${drawn ? '<span class="chip mn">Sorteo hecho</span>' : closed ? '<span class="chip bt">Cerrada</span>' : ''}`;

    if (S.tab === 'inicio') {
      let hero;
      if (drawn) {
        const to = fruit && r.pairs?.[fruit];
        hero = to ? `<div class="card target center"><p class="cdlabel">Tu fruta secreta es</p>${badge(to, 'big')}<h2 class="youare">${esc(fname(to))}</h2>
            <p class="muted small" style="margin:0">Tope ${esc(money(r.budget, r.currency))}. ¡Que no se entere!</p></div>
          <div class="card"><h3>Lo que pidió ${esc(fname(to))}</h3><div class="wishes">${byFruit(to).map(w => wishHTML(w, false)).join('') || '<p class="empty-note">Todavía no ha agregado regalos. Revisa más tarde.</p>'}</div></div>`
          : `<div class="card center"><h2>El sorteo ya se hizo</h2><p class="muted">${fruit ? 'Entraste después del sorteo, así que no te tocó ninguna fruta.' : 'No participaste como fruta en esta sala.'}</p></div>`;
      } else if (closed) {
        hero = `<div class="card center hero2"><p class="cdlabel">Se acabó el tiempo</p><h2>${!taken.length ? 'No se unió ninguna fruta' : taken.length < 2 ? 'No se pudo sortear: solo hay 1 fruta' : 'Sorteando…'}</h2>${fruit ? `<p class="muted small" style="margin:0">Tú eres ${esc(fname(fruit))}.</p>` : ''}<p class="muted small">Ya nadie más puede entrar a esta sala.</p></div>`;
      } else {
        hero = `<div class="card center hero2">
          ${fruit ? badge(fruit, 'mid') : ''}
          <p class="cdlabel">${fruit ? 'Vas a ver la fruta que te toca en' : 'El sorteo será en'}</p>
          <div class="cd" role="timer">${cdHTML(r.deadline)}</div>
          <p class="muted small" style="margin:0">${esc(fmtDate(r.deadline))}</p></div>`;
      }
      $('#hero').innerHTML = hero;
      $('#info').innerHTML = `<div class="card">
        <div class="meter" role="img" aria-label="${taken.length} de ${r.max} frutas"><i style="width:${Math.min(100, taken.length / r.max * 100)}%"></i></div>
        <p class="small muted" style="margin:6px 0 0"><b>${taken.length} de ${r.max}</b> frutas en la sala</p>
        ${taken.length ? `<div class="garland">${taken.map(id => badge(id)).join('')}</div>` : ''}
        ${!closed && !drawn ? `<div class="codebox"><span class="small muted">Código</span><span class="code">${esc(code)}</span><button type="button" class="lav" id="copy">Copiar invitación</button><button type="button" class="mint" id="invfr">Invitar amigos</button></div>
          <p class="muted small" style="margin-bottom:0">Cuando se acabe el tiempo ya nadie más podrá entrar.</p>` : ''}
        ${host && !fruit && !closed && !drawn && taken.length < r.max ? `<div class="actions"><button type="button" class="mint" id="joinme">Participar yo también</button></div>` : ''}
      </div>`;
    }

    if (S.tab === 'lista') {
      $('#mefruit').innerHTML = `${badge(fruit, 'mid')}<div><p class="muted small" style="margin:0">En esta sala eres</p><h2 style="margin:0">${esc(fname(fruit))}</h2>
        <p class="muted small" style="margin:0">${drawn ? 'Alguien te va a regalar algo de tu lista.' : 'Nadie sabe que eres tú.'}</p></div>`;
      $('#mylist').innerHTML = byFruit(fruit).map(w => wishHTML(w, true)).join('') || '<p class="empty-note">Aún no agregas regalos. ¡Pide lo que quieras!</p>';
    }

    if (S.tab === 'frutas') {
      const q = nameKey($('#q').value || '');
      const shown = taken.filter(id => !q || nameKey(fname(id)).includes(q));
      $('#all').innerHTML = !taken.length ? '<p class="empty-note">Aún no hay frutas en la sala.</p>'
        : !shown.length ? '<p class="empty-note">Ninguna fruta con ese nombre.</p>'
        : shown.map(id => `<div class="card"><div class="fhead">${badge(id)}<h3>${esc(fname(id))}${id === fruit ? ' <span class="muted small">(tú)</span>' : ''}</h3></div>
            <div class="wishes">${byFruit(id).map(w => wishHTML(w, false)).join('') || '<p class="empty-note">Todavía sin regalos.</p>'}</div></div>`).join('');
    }

    if (S.tab === 'gente') {
      // Si quien creó la sala también juega, solo ve las frutas (sin nombres).
      const playing = !!fruit;
      const list = [...members].sort((a, b) => playing
        ? fname(a.fruit).localeCompare(fname(b.fruit), 'es')
        : (a.name || '').localeCompare(b.name || '', 'es'));
      const rmBtn = m => drawn ? '' : `<button type="button" class="ghost danger" data-rm="${esc(m.fruit)}">${S.sure === m.fruit ? '¿Seguro? Toca otra vez' : 'Quitar'}</button>`;
      $('#plist').innerHTML = list.length ? list.map(m => playing
        ? `<div class="prow">${badge(m.fruit)}
            <span class="pi"><b>${esc(fname(m.fruit))}${m.uid === me.uid ? ' <span class="muted small">(tú)</span>' : ''}</b></span>
            ${rmBtn(m)}</div>`
        : `<div class="prow">${avatar(m.avatar)}
            <span class="pi"><b>${esc(m.name)}</b><span class="small muted">es ${esc(fname(m.fruit))}</span></span>
            ${badge(m.fruit)}${rmBtn(m)}</div>`).join('') : '<p class="empty-note">Nadie se ha unido todavía.</p>';
      $('#drawbox').innerHTML = `<h3>${drawn ? 'Sorteo hecho ✓' : 'Sorteo'}</h3>
        <p class="muted small">${taken.length < 2 ? 'Se necesitan al menos 2 frutas.' : drawn ? 'Si quieres, puedes revolver otra vez: a cada fruta le puede tocar otra distinta.' : 'Se hará solo cuando se acabe el tiempo, o puedes hacerlo ahora.'}</p>
        <div class="actions"><button type="button" id="drawNow" ${taken.length < 2 ? 'disabled' : ''}>${S.drawSure ? 'Toca otra vez para confirmar' : drawn ? 'Volver a revolver' : 'Sortear ahora'}</button></div>`;
    }
  }

  function bind() {
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => setTab(b.dataset.tab));
    const q = $('#q'); if (q) q.oninput = paint;

    app.onclick = async e => {
      const t = e.target;
      const z = t.closest('[data-zoom]');
      if (z) { const d = $('#zoom'); $('img', d).src = z.src; d.showModal(); return; }
      if (t.id === 'zoom') { t.close(); return; }
      if (t.closest('#invfr')) { pickFriendsToInvite(S.data.room); return; }
      if (t.closest('#copy')) {
        const r = S.data.room;
        const text = `¡Únete a la fruta secreta "${r.name}"! Código: ${code}\n${location.origin}${location.pathname}#/sala/${code}`;
        try { await navigator.clipboard.writeText(text); toast('Invitación copiada'); } catch { toast(`Código: ${code}`); }
        return;
      }
      const jm = t.closest('#joinme');
      if (jm) { jm.disabled = true; try { await revealJoin(code); S.key = ''; render(); } catch (err) { toast(err.user ? err.message : 'No se pudo'); jm.disabled = false; render(); } return; }
      const dn = t.closest('#drawNow');
      if (dn) {
        if (!S.drawSure) { S.drawSure = true; paint(); return; }
        dn.disabled = true;
        const again = S.data.room.status === 'drawn';
        try { await store.redraw(code); toast(again ? '¡Sorteo revuelto otra vez!' : '¡Sorteo hecho!'); } catch (err) { toast(err.user ? err.message : 'No se pudo sortear'); }
        S.drawSure = false; paint();
        return;
      }
      const rm = t.closest('[data-rm]');
      if (rm) {
        const f = rm.dataset.rm;
        if (S.sure !== f) { S.sure = f; paint(); return; }
        rm.disabled = true; S.sure = null;
        try { await store.removeFruit(code, f); toast(`Quitaste a ${fname(f)}`); } catch (err) { toast(err.user ? err.message : 'No se pudo quitar'); console.error(err); paint(); }
        return;
      }
      const ed = t.closest('[data-edit]'), del = t.closest('[data-del]');
      if (ed) {
        const w = S.data.wishes.find(x => x.id === ed.dataset.edit); if (!w) return;
        S.editing = w.id; S.newImg = undefined;
        $('#wname').value = w.title; $('#wdesc').value = w.desc || ''; $('#wurl').value = w.url || '';
        showPrev(w.img); $('#wtitle').textContent = 'Editar regalo'; $('#wcancel').hidden = false;
        $('#wform').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#wname').focus();
      }
      if (del) {
        if (del.dataset.sure !== '1') { del.dataset.sure = '1'; del.textContent = '¿Seguro?'; return; }
        await store.deleteWish(code, del.dataset.del); toast('Regalo borrado');
        if (S.editing === del.dataset.del) resetForm();
      }
    };

    const rs = $('#rset');
    if (rs) rs.onsubmit = async e => {
      e.preventDefault();
      const btn = e.submitter; btn.disabled = true; $('#serr').textContent = '';
      try {
        await store.reopen(code, { deadline: new Date($('#sdate').value).getTime(), max: parseInt($('#smax').value, 10) || 0 });
        S.drawTried = false;
        toast('Sala reabierta. El sorteo será en la nueva fecha.');
      } catch (err) { $('#serr').textContent = err.user ? err.message : 'No se pudo guardar.'; console.error(err); btn.disabled = false; }
    };

    const wf = $('#wform');
    if (!wf) return;
    $('#wimg').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { S.newImg = await shrinkImage(f); showPrev(S.newImg); } catch (err) { $('#werr').textContent = err.message; }
    };
    $('#wcancel').onclick = resetForm;
    wf.onsubmit = async e => {
      e.preventDefault();
      const btn = $('#wsave'); btn.disabled = true; $('#werr').textContent = '';
      const rawUrl = $('#wurl').value.trim(), url = cleanUrl(rawUrl);
      if (rawUrl && !url) { $('#werr').textContent = 'Ese enlace no parece válido.'; btn.disabled = false; return; }
      const data = { title: $('#wname').value.trim(), desc: $('#wdesc').value.trim(), url };
      if (S.newImg !== undefined) data.img = S.newImg || '';
      try {
        if (S.editing) { await store.updateWish(code, S.editing, data); toast('Regalo actualizado'); }
        else { await store.addWish(code, { ...data, img: data.img || '', fruit: my() }); toast('Regalo agregado'); }
        resetForm();
      } catch (err) { $('#werr').textContent = 'No se pudo guardar. Prueba con una imagen más pequeña.'; console.error(err); }
      btn.disabled = false;
    };
  }
  function resetForm() {
    const wf = $('#wform'); if (!wf) return;
    wf.reset(); S.editing = null; S.newImg = undefined;
    $('#wprev').innerHTML = ''; $('#wtitle').textContent = 'Agregar un regalo'; $('#wcancel').hidden = true;
  }
  function showPrev(src) {
    $('#wprev').innerHTML = src ? `<img class="preview" src="${esc(src)}" alt="Vista previa"><button type="button" class="link" id="wrm">Quitar imagen</button>` : '';
    const rm = $('#wrm'); if (rm) rm.onclick = () => { S.newImg = null; $('#wimg').value = ''; showPrev(''); };
  }
}

/* ---------- Amigos (lista en vivo para todo el sitio) ---------- */
const FR = { list: [], subs: new Set(), stop: null };
const seenKey = uid => `fs-seen-${me.uid}-${uid}`;
const isUnread = f => f.status === 'friends' && f.last && f.last.from !== me.uid && f.last.at > Number(localStorage.getItem(seenKey(f.uid)) || 0);
function markSeen(uid) { try { localStorage.setItem(seenKey(uid), String(Date.now())); } catch {} paintFrBadge(); }
function paintFrBadge() {
  const n = FR.list.filter(f => f.status === 'received' || isUnread(f)).length;
  const b = $('#frbadge'); if (!b) return;
  b.hidden = !n; b.textContent = n > 9 ? '9+' : n;
}
function startFriends() {
  if (FR.stop) FR.stop();
  FR.list = [];
  if (!me) { FR.stop = null; paintFrBadge(); return; }
  FR.stop = store.watchFriends(me.uid, list => {
    FR.list = list.map(f => ({ ...f, uid: f.uid || f.id }));
    paintFrBadge();
    FR.subs.forEach(f => f());
  });
}
function onFriends(f) { FR.subs.add(f); onLeave(() => FR.subs.delete(f)); }
const friendsOnly = () => FR.list.filter(f => f.status === 'friends');
const tagTxt = f => (f.tag ? ` #${esc(f.tag)}` : '');
const hhmm = ms => new Date(ms).toLocaleString('es', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' });

// Ventanita para elegir a qué amigos invitar a una sala.
function pickFriendsToInvite(room) {
  const d = $('#pick');
  const draw = () => {
    const fs = friendsOnly();
    d.innerHTML = `<div class="pickbox"><h3>Invitar a "${esc(room.name)}"</h3>
      ${fs.length ? `<div class="plist">${fs.map(f => `<div class="prow">${avatar(f.avatar)}<span class="pi"><b>${esc(f.name)}</b><span class="small muted">@${esc(f.username)}${tagTxt(f)}</span></span>
        ${room.users?.[f.uid] ? '<span class="small muted">Ya está</span>' : `<button type="button" class="lav" data-inv="${esc(f.uid)}">Invitar</button>`}</div>`).join('')}</div>`
        : '<p class="muted">Todavía no tienes amigos. Agrégalos en la pestaña <b>Amigos</b>.</p>'}
      <div class="actions"><button type="button" class="ghost wide" data-close>Listo</button></div></div>`;
  };
  draw();
  d.onclick = async e => {
    if (e.target === d || e.target.closest('[data-close]')) { d.close(); return; }
    const b = e.target.closest('[data-inv]'); if (!b) return;
    b.disabled = true;
    try { await store.sendMessage(me, b.dataset.inv, { invite: { code: room.code, name: room.name } }); b.textContent = 'Enviada ✓'; }
    catch (err) { console.error(err); b.disabled = false; toast('No se pudo enviar'); }
  };
  d.showModal();
}


// QR con un enlace que abre "agregar amigo" con tu id.
let qrLib = null;
function loadQR() {
  qrLib ??= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
    s.integrity = 'sha384-8FWZA6BGMXhsfO+BLtrJK0We6gg5o1JyO8xQm6peWDEUs17ACA5ziE/NIAkl9z2k';
    s.crossOrigin = 'anonymous';
    s.onload = () => res(window.qrcode);
    s.onerror = () => { qrLib = null; rej(new Error('No se pudo cargar el QR.')); };
    document.head.appendChild(s);
  });
  return qrLib;
}
const addLink = tag => `${location.origin}${location.pathname}#/agregar/${tag}`;
const WA_ICON = '<svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.9 1 3.9.8a3.3 3.3 0 0 0 2.2-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.7-.5Z"/></svg>';
const myInviteText = () => `¡Agrégame como amigo en Fruta secreta! 🍓 Soy ${me.name} (#${me.tag})\n${addLink(me.tag)}`;
async function copyMyLink() {
  if (!me.tag) { toast('Tu id todavía se está creando, intenta en un momento.'); return; }
  try { await navigator.clipboard.writeText(myInviteText()); toast('Enlace copiado. ¡Pégalo en WhatsApp!'); }
  catch { prompt('Copia este enlace:', addLink(me.tag)); }
}
function sendMyLinkWA() {
  if (!me.tag) { toast('Tu id todavía se está creando, intenta en un momento.'); return; }
  window.open(`https://wa.me/?text=${encodeURIComponent(myInviteText())}`, '_blank', 'noopener');
}
async function showMyQR() {
  const d = $('#pick');
  if (!me.tag) { toast('Tu id todavía se está creando, intenta en un momento.'); return; }
  d.innerHTML = '<div class="pickbox center"><p class="loading">Haciendo tu QR…</p></div>';
  d.showModal();
  d.onclick = e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); };
  try {
    const qrcode = await loadQR();
    const qr = qrcode(0, 'M'); qr.addData(addLink(me.tag)); qr.make();
    d.innerHTML = `<div class="pickbox center">
      <div class="qrhead">${avatar(me.avatar)}<span class="pi"><b>${esc(me.name)}</b><span class="small muted">@${esc(me.username)} <span class="tagid">#${esc(me.tag)}</span></span></span></div>
      <div class="qrbox">${qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true })}</div>
      <p class="muted small">Que tu amigo lo escanee con la cámara del celular para agregarte.</p>
      <div class="actions center"><button type="button" class="wa" id="qrwa">${WA_ICON} WhatsApp</button><button type="button" class="mint" id="qrcopy">Copiar enlace</button><button type="button" class="ghost" data-close>Cerrar</button></div></div>`;
    $('#qrcopy').onclick = copyMyLink;
    $('#qrwa').onclick = sendMyLinkWA;
  } catch (err) { d.innerHTML = `<div class="pickbox center"><p class="err">${esc(err.message)}</p><button type="button" class="ghost" data-close>Cerrar</button></div>`; }
}

// Al abrir el enlace del QR: muestra a la persona y el botón para agregarla.
async function viewAgregar(tag) {
  setNav('amigos'); setCorner();
  const t = tok;
  app.innerHTML = '<section class="page"><div class="card center" id="addcard"><p class="loading">Buscando…</p></div></section>';
  const other = await store.findUser(tag).catch(() => null);
  if (t !== tok) return;
  const box = $('#addcard');
  if (!other) { box.innerHTML = '<h2>No encontramos a nadie con ese id</h2><a class="btn" href="#/amigos">Ir a Amigos</a>'; return; }
  const draw = () => {
  const f = FR.list.find(x => x.uid === other.uid);
  box.innerHTML = `<div class="qrhead col">${avatar(other.avatar, 'xl')}<h2 style="margin:6px 0 0">${esc(other.name)}</h2><p class="muted" style="margin:0">@${esc(other.username)} <span class="tagid">#${esc(other.tag || tag)}</span></p></div>
    ${other.uid === me.uid ? '<p class="muted">¡Este es tu propio QR! Muéstraselo a tus amigos.</p><a class="btn ghost" href="#/amigos">Ir a Amigos</a>'
      : f?.status === 'friends' ? `<p class="muted">Ya son amigos.</p><a class="btn" href="#/chat/${esc(other.uid)}">Abrir chat</a>`
      : f?.status === 'sent' ? '<p class="muted">Ya le mandaste una solicitud. Espera a que la acepte.</p><a class="btn ghost" href="#/amigos">Ir a Amigos</a>'
      : `<div class="actions center"><button id="addnow">${f?.status === 'received' ? 'Aceptar solicitud' : 'Agregar amigo'}</button></div><p class="err" id="adderr"></p>`}`;
  const b = $('#addnow');
  if (b) b.onclick = async () => {
    b.disabled = true;
    try { await store.addFriend(me, other); toast(f?.status === 'received' ? '¡Ahora son amigos!' : `Solicitud enviada a ${other.name}`); location.hash = '#/amigos'; }
    catch (err) { $('#adderr').textContent = err.user ? err.message : 'No se pudo.'; b.disabled = false; console.error(err); }
  };
  };
  onFriends(draw); draw();
}

function viewAmigos() {
  setNav('amigos'); setCorner();
  app.innerHTML = `<section class="page">
    <form class="card addcode" id="addf">
      <h2>Agregar amigo</h2>
      <p class="muted small">Escribe el usuario de tu amigo o su id (por ejemplo #1234).</p>
      <div class="inline"><input id="fuser" maxlength="30" autocomplete="off" autocapitalize="none" placeholder="Usuario o #1234" aria-label="Usuario o id de tu amigo"><button>Agregar</button></div>
      <p class="err" id="ferr"></p>
    </form>
    <div class="card t-lav center invme">
      <h3>Invita a tus amigos a agregarte</h3>
      <p class="muted small">Mándales tu enlace por WhatsApp: al abrirlo les sale tu perfil con el botón para agregarte.</p>
      <div class="actions center">
        <button type="button" class="wa" id="mywa">${WA_ICON} Enviar por WhatsApp</button>
        <button type="button" class="mint" id="mycopy">Copiar mi enlace</button>
        <button type="button" class="lav" id="myqr">Mi QR</button>
      </div>
    </div>
    <div id="freq"></div>
    <h2 class="sect">Mis amigos</h2>
    <div class="rooms" id="flist"><p class="loading">Cargando…</p></div>
    <p class="muted small center">Tu usuario es <b>${esc(me.username)}</b>${me.tag ? ` y tu id es <b class="tagid">#${esc(me.tag)}</b>` : ''}. Pásaselo a tus amigos para que te agreguen.</p>
  </section>`;
  $('#addf').onsubmit = async e => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true; $('#ferr').textContent = '';
    try {
      const name = $('#fuser').value.trim();
      if (!name) throw uerr('Escribe un usuario.');
      const other = await store.findUser(name);
      if (!other) throw uerr('No encontramos a nadie con ese usuario o id.');
      await store.addFriend(me, other);
      $('#fuser').value = '';
      toast(`Solicitud enviada a ${other.name}`);
    } catch (err) { $('#ferr').textContent = err.user ? err.message : 'No se pudo enviar.'; console.error(err); }
    btn.disabled = false;
  };
  $('#myqr').onclick = showMyQR;
  $('#mycopy').onclick = copyMyLink;
  $('#mywa').onclick = sendMyLinkWA;
  const sure = new Set();
  const paint = () => {
    const rec = FR.list.filter(f => f.status === 'received'), sent = FR.list.filter(f => f.status === 'sent');
    const fs = friendsOnly().sort((a, b) => (b.last?.at || b.at || 0) - (a.last?.at || a.at || 0));
    $('#freq').innerHTML = rec.length || sent.length ? `<div class="card">
      ${rec.length ? `<h3>Solicitudes de amistad</h3>${rec.map(f => `<div class="prow">${avatar(f.avatar)}<span class="pi"><b>${esc(f.name)}</b><span class="small muted">@${esc(f.username)}${tagTxt(f)} quiere ser tu amigo</span></span>
        <button type="button" class="mint" data-ok="${esc(f.uid)}">Aceptar</button><button type="button" class="ghost" data-no="${esc(f.uid)}">No</button></div>`).join('')}` : ''}
      ${sent.length ? `<h3 style="margin-top:${rec.length ? 14 : 0}px">Enviadas</h3>${sent.map(f => `<div class="prow">${avatar(f.avatar)}<span class="pi"><b>${esc(f.name)}</b><span class="small muted">Esperando respuesta</span></span>
        <button type="button" class="ghost" data-no="${esc(f.uid)}">Cancelar</button></div>`).join('')}` : ''}
    </div>` : '';
    $('#flist').innerHTML = fs.length ? fs.map(f => `<a class="roomitem" href="#/chat/${esc(f.uid)}">${avatar(f.avatar)}
        <span class="ri"><b class="rname">${esc(f.name)}</b><span class="small muted">${f.last ? `${f.last.from === me.uid ? 'Tú: ' : ''}${esc(f.last.text)}` : `@${esc(f.username)}${tagTxt(f)} · Toca para chatear`}</span></span>
        ${isUnread(f) ? '<span class="dotn">nuevo</span>' : '<span class="chev" aria-hidden="true">›</span>'}</a>`).join('')
      : `<div class="card center emptyrooms"><div class="authart" aria-hidden="true">${['gato', 'conejo', 'oso'].map(id => avatar(id)).join('')}</div>
         <h3>Aún no tienes amigos aquí</h3><p class="muted small">Agrega a alguien con su usuario para chatear y mandarle invitaciones.</p></div>`;
  };
  onFriends(paint); paint();
  app.onclick = async e => {
    const ok = e.target.closest('[data-ok]'), no = e.target.closest('[data-no]');
    if (ok) { ok.disabled = true; try { await store.acceptFriend(me, ok.dataset.ok); toast('¡Ahora son amigos!'); } catch (err) { console.error(err); toast('No se pudo'); ok.disabled = false; } }
    if (no) {
      if (!sure.has(no.dataset.no)) { sure.add(no.dataset.no); no.textContent = '¿Seguro?'; return; }
      no.disabled = true; try { await store.removeFriend(me, no.dataset.no); } catch (err) { console.error(err); toast('No se pudo'); }
    }
  };
}

function viewChat(uid) {
  setNav('amigos'); setCorner();
  const t = tok;
  app.innerHTML = `<section class="page chatpage">
    <div class="chathead"><a href="#/amigos" class="back">‹ Amigos</a><span id="chwho"></span></div>
    <div class="msgs" id="msgs"><p class="loading">Cargando…</p></div>
    <form class="chatform" id="chf">
      <button type="button" class="ghost" id="chinv" title="Invitar a una sala" aria-label="Invitar a una sala">${GIFT}</button>
      <input id="chtext" maxlength="500" autocomplete="off" placeholder="Escribe un mensaje…" aria-label="Mensaje">
      <button id="chsend">Enviar</button>
    </form>
    <p class="err" id="cherr"></p>
  </section>`;
  const friend = () => FR.list.find(f => f.uid === uid);
  const head = () => {
    const f = friend();
    if (!f) { $('#chwho').innerHTML = '<span class="muted">…</span>'; return; }
    $('#chwho').innerHTML = `${avatar(f.avatar)}<span class="pi"><b>${esc(f.name)}</b><span class="small muted">@${esc(f.username)}${tagTxt(f)}</span></span>`;
    const notFriend = f.status !== 'friends';
    $('#chtext').disabled = $('#chsend').disabled = $('#chinv').disabled = notFriend;
    $('#cherr').textContent = notFriend ? 'Solo puedes chatear cuando acepten la solicitud de amistad.' : '';
  };
  onFriends(head); head();
  let msgs = [];
  const paint = () => {
    const box = $('#msgs');
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.innerHTML = msgs.length ? msgs.map(m => {
      const mine = m.from === me.uid;
      const body = m.invite ? `<div class="invcard"><span class="small">${mine ? 'Invitaste a' : 'Te invitó a'}</span><b>${esc(m.invite.name)}</b><span class="small muted">Código ${esc(m.invite.code)}</span>
          ${mine ? '' : `<button type="button" class="mint" data-join="${esc(m.invite.code)}">Unirme</button><span class="err small" data-jerr></span>`}</div>`
        : esc(m.text);
      return `<div class="msg ${mine ? 'me' : ''}"><div class="bubble">${body}</div><span class="when">${hhmm(m.at)}</span></div>`;
    }).join('') : '<p class="empty-note center">Aún no hay mensajes. ¡Saluda! 👋</p>';
    if (atBottom || !paint.done) box.scrollTop = box.scrollHeight;
    paint.done = true;
    markSeen(uid);
  };
  onLeave(store.watchChat(me, uid, v => { if (t !== tok) return; msgs = v; paint(); }));
  $('#chf').onsubmit = async e => {
    e.preventDefault();
    const inp = $('#chtext'), text = inp.value;
    if (!text.trim()) return;
    inp.value = '';
    try { await store.sendMessage(me, uid, { text }); } catch (err) { console.error(err); inp.value = text; toast('No se pudo enviar'); }
    inp.focus();
  };
  $('#chinv').onclick = async () => {
    const d = $('#pick');
    d.innerHTML = '<div class="pickbox"><p class="loading">Buscando tus salas…</p></div>'; d.showModal();
    const rooms = (await store.myRooms(me.uid).catch(() => []))
      .filter(l => l.room.status !== 'drawn' && Date.now() < l.room.deadline && !l.room.users?.[uid]);
    d.innerHTML = `<div class="pickbox"><h3>Invitar a una sala</h3>
      ${rooms.length ? rooms.map(l => `<div class="prow"><span class="badge giftb">${GIFT}</span><span class="pi"><b>${esc(l.room.name)}</b><span class="small muted">Cierra en ${esc(shortLeft(l.room.deadline))}</span></span>
        <button type="button" class="lav" data-room="${esc(l.code)}">Invitar</button></div>`).join('')
        : '<p class="muted">No tienes salas abiertas a las que se pueda unir.</p>'}
      <div class="actions"><button type="button" class="ghost wide" data-close>Cerrar</button></div></div>`;
    d.onclick = async e => {
      if (e.target === d || e.target.closest('[data-close]')) { d.close(); return; }
      const b = e.target.closest('[data-room]'); if (!b) return;
      const l = rooms.find(x => x.code === b.dataset.room);
      b.disabled = true;
      try { await store.sendMessage(me, uid, { invite: { code: l.code, name: l.room.name } }); d.close(); }
      catch (err) { console.error(err); b.disabled = false; toast('No se pudo enviar'); }
    };
  };
  app.onclick = e => {
    const j = e.target.closest('[data-join]'); if (!j) return;
    joinFlow(j.dataset.join, j.parentElement.querySelector('[data-jerr]'), j);
  };
}

/* ---------- Rutas ---------- */
function route() {
  cleanup.forEach(f => f()); cleanup = []; app.onclick = null; cornerAction = null; tok++;
  if (!me) { viewAuth(); return; }
  $('#tabbar').hidden = false;
  const h = location.hash;
  const m = h.match(/^#\/sala\/([A-Z0-9]{6})$/i);
  if (m) viewRoom(m[1].toUpperCase());
  else if (h === '#/crear') viewCrear();
  else if (h === '#/perfil') viewPerfil();
  else if (h === '#/amigos') viewAmigos();
  else if (/^#\/agregar\/\d{4,5}$/.test(h)) viewAgregar(h.slice(10));
  else if (/^#\/chat\/[\w-]+$/.test(h)) viewChat(h.slice(7));
  else viewSalas();
  window.scrollTo(0, 0);
}

openStore().then(s => {
  store = s;
  $('#mode').hidden = !s.isDemo;
  $('.brand .dot').outerHTML = badge('fresa');
  const syncTheme = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    const b = $('#theme'); b.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'); b.title = dark ? 'Modo claro' : 'Modo oscuro';
  };
  syncTheme();
  $('#theme').onclick = () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('fs-theme', t); } catch {}
    syncTheme();
  };
  $('#me').onclick = () => { if (cornerAction) cornerAction(); else location.hash = '#/perfil'; };
  let started = false;
  s.onAuth(p => {
    const changed = (me?.uid || null) !== (p?.uid || null);
    me = p;
    if (changed) startFriends();
    if (!started) { started = true; window.addEventListener('hashchange', route); route(); }
    else if (changed) {
      // Al entrar, ir a "Mis salas" salvo que venga de una invitación.
      if (p && !/^#\/(sala|agregar)\//.test(location.hash) && location.hash !== '#/') location.hash = '#/';
      else route();
    }
  });
});
