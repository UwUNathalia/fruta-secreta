import { openStore } from './store.js';
import { FRUITS, fruitById, fruitSVG, MAX_PEOPLE } from './fruits.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};
const CURRENCIES = ['MXN', 'USD', 'COP', 'PEN', 'CLP', 'ARS', 'BOB', 'GTQ', 'EUR'];
const money = (n, cur) => { try { return new Intl.NumberFormat('es', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n); } catch { return `${n} ${cur}`; } };
const fmtDate = ms => new Date(ms).toLocaleString('es', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const nameKey = s => s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');

async function hash(text) {
  if (crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381; for (const c of text) h = (h * 33 + c.charCodeAt(0)) >>> 0; return 'x' + h.toString(16);
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3200);
}

function badge(fruitId, cls = '') {
  const f = fruitById(fruitId);
  if (!f) return `<span class="badge empty ${cls}" aria-hidden="true"></span>`;
  return `<span class="badge ${cls}" style="--c:${f.color}" title="${esc(f.name)}">${fruitSVG(fruitId)}</span>`;
}
const fname = id => fruitById(id)?.name || '?';
const GIFT = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#5b3a5e" stroke-width="2.5" stroke-linejoin="round"><rect x="8" y="20" width="32" height="22" rx="4" fill="#fff"/><rect x="5" y="13" width="38" height="9" rx="3" fill="#ffb3cb"/><path d="M24 13v29" stroke="#ff9bbd" stroke-width="5"/><path d="M24 13c-4-8-13-7-10-1 2 3 10 1 10 1zm0 0c4-8 13-7 10-1-2 3-10 1-10 1z" fill="#c9b8f5"/></g></svg>`;
const BOWL = ['fresa', 'pina', 'uva', 'sandia', 'cereza', 'durazno', 'platano', 'kiwi', 'limon', 'pera', 'mango', 'arandano', 'coco', 'pitahaya', 'manzana'];

function countdown(ms) {
  let s = Math.max(0, Math.floor((ms - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  return d ? `${d} d ${h} h ${m} min` : `${h} h ${m} min ${s} s`;
}

// Reduce una imagen a máx 640 px en JPEG para que quepa en la base de datos.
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

let store, stopWatch = null, tick = null;

/* ---------------- Inicio ---------------- */
function viewHome() {
  const def = new Date(); def.setDate(def.getDate() + 7); def.setHours(18, 0, 0, 0);
  const local = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  app.innerHTML = `
  <section class="band hero"><div class="wrap homehero">
    <div>
      <p class="sub">Amigo secreto navideño</p>
      <h1>Fruta secreta</h1>
      <p>Cada quien es una fruta. Crea una sala, comparte el código, descubre tu fruta, pide tus regalos y, el día del sorteo, te tocará regalarle a otra fruta.</p>
    </div>
    <div class="bowl" aria-hidden="true">${BOWL.map((id, i) => `<span class="float" style="animation-delay:${(i % 5) * -0.6}s">${badge(id)}</span>`).join('')}</div>
  </div></section>
  <section class="band" style="padding-top:0"><div class="wrap grid2 lift">
    <form class="card t-mint" id="join">
      <h2>Unirme a una sala</h2>
      <p class="muted small">Escribe el código que te pasó quien organiza.</p>
      <label for="jcode">Código de la sala</label>
      <input id="jcode" maxlength="6" autocomplete="off" placeholder="Ej. K7PQ2M" style="text-transform:uppercase;letter-spacing:.15em;font-weight:800" required>
      <div class="actions"><button>Entrar</button></div>
      <p class="err" id="jerr"></p>
    </form>
    <form class="card t-lav" id="create">
      <h2>Crear una sala</h2>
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
      <p class="muted small">Hasta esa fecha se pueden registrar las frutas; al llegar, el sorteo se hace solo y nadie se toca a sí mismo.</p>
      <div class="actions"><button class="mint">Crear sala</button></div>
      <p class="err" id="cerr"></p>
    </form>
  </div></section>
  <section class="band" style="padding-top:0"><div class="wrap card">
    <h2>Cómo funciona</h2>
    <div class="steps">
      <div>${badge('fresa')}<span><b>Crea la sala</b><br><span class="muted small">Pones el tope de dinero, el máximo de personas y la fecha.</span></span></div>
      <div>${badge('pina')}<span><b>Comparte el código</b><br><span class="muted small">Cada quien entra y descubre qué fruta es, sin repetir.</span></span></div>
      <div>${badge('uva')}<span><b>Pide tus regalos</b><br><span class="muted small">Agrega las opciones que quieras, con foto, descripción y enlace.</span></span></div>
      <div>${badge('sandia')}<span><b>Sorteo automático</b><br><span class="muted small">En la fecha se reparte quién le regala a qué fruta.</span></span></div>
    </div>
  </div></section>`;

  $('#join').onsubmit = async e => {
    e.preventDefault();
    const code = $('#jcode').value.trim().toUpperCase();
    const room = await store.getRoom(code).catch(() => null);
    if (!room) { $('#jerr').textContent = 'No existe una sala con ese código.'; return; }
    location.hash = `#/sala/${code}`;
  };
  $('#create').onsubmit = async e => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true; $('#cerr').textContent = '';
    try {
      const deadline = new Date($('#cdate').value).getTime();
      if (!(deadline > Date.now())) throw Object.assign(new Error('La fecha del sorteo debe ser en el futuro.'), { user: true });
      const max = Math.min(MAX_PEOPLE, Math.max(3, parseInt($('#cmax').value, 10) || 3));
      const hostKey = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now();
      const code = await store.createRoom({
        name: $('#cname').value.trim(), max, deadline,
        budget: Math.max(0, Number($('#cbudget').value) || 0), currency: $('#ccur').value,
        hostKeyHash: await hash(hostKey),
      });
      ls.set(`fs-host-${code}`, hostKey);
      location.hash = `#/sala/${code}`;
      toast('Sala creada. Comparte el código.');
    } catch (err) { $('#cerr').textContent = err.user ? err.message : 'No se pudo crear la sala.'; console.error(err); }
    btn.disabled = false;
  };
}

/* ---------------- Sala ---------------- */
function viewRoom(code) {
  const S = { code, data: null, me: ls.get(`fs-me-${code}`), isHost: false, key: '', editing: null, newImg: undefined, drawTried: false, revealing: false };
  app.innerHTML = '<p class="loading">Abriendo la sala…</p>';

  const hostKey = ls.get(`fs-host-${code}`);
  stopWatch = store.watch(code, async data => {
    if (data.error && !data.room) { app.innerHTML = `<div class="band wrap"><div class="card"><h2>No se pudo abrir la sala</h2><p class="muted">${esc(data.error)}</p></div></div>`; return; }
    if (!data.room) { app.innerHTML = `<div class="band wrap"><div class="card"><h2>Esa sala no existe</h2><p class="muted">Revisa el código.</p><a class="btn" href="#/">Volver</a></div></div>`; return; }
    S.data = data;
    if (hostKey && !S.isHost) S.isHost = (await hash(hostKey)) === data.room.hostKeyHash;
    if (S.me && !data.members.some(m => m.fruit === S.me)) { S.me = null; ls.del(`fs-me-${code}`); }
    maybeDraw();
    render();
  });
  tick = setInterval(() => {
    if (!S.data) return;
    for (const id of ['#cd', '#cd2']) { const el = $(id); if (el) el.textContent = countdown(S.data.room.deadline); }
    if (!S.closedSeen && Date.now() >= S.data.room.deadline) { S.closedSeen = true; maybeDraw(); render(); }
  }, 1000);

  function maybeDraw() {
    const r = S.data.room;
    if (r.status === 'drawn' || Date.now() < r.deadline || S.drawTried) return;
    if ((r.taken || []).length < 3) return;
    S.drawTried = true;
    store.draw(code).catch(e => console.error(e));
  }

  function render() {
    if (S.revealing) return;
    const { room } = S.data;
    const closed = Date.now() >= room.deadline;
    const key = [S.me || '', room.status, closed, S.isHost].join('|');
    if (key !== S.key) { S.key = key; skeleton(); }
    paint();
  }

  // Partes que no cambian mientras escribes (formularios).
  function skeleton() {
    const { room } = S.data;
    const closed = Date.now() >= room.deadline;
    const drawn = room.status === 'drawn';
    let main = '';
    if (!S.me) {
      main = `<div class="grid2">
        ${!closed && !drawn ? `<form class="card t-pink" id="reg">
          <h2>¿Qué fruta soy?</h2>
          <p class="muted small">Tu nombre solo lo ve quien organiza; las demás personas solo verán tu fruta.</p>
          <label for="rname">Tu nombre</label><input id="rname" maxlength="40" autocomplete="name" required>
          <label for="rpin">Crea un PIN de 4 a 6 números</label><input id="rpin" inputmode="numeric" pattern="[0-9]{4,6}" maxlength="6" required>
          <p class="muted small">Con tu nombre y PIN podrás volver a entrar desde otro celular o computadora.</p>
          <div class="actions"><button>Averiguar mi fruta</button></div>
          <p class="err" id="rerr"></p>
        </form>` : `<div class="card t-peach"><h2>${drawn ? 'El sorteo ya se hizo' : 'El registro cerró'}</h2><p class="muted">Si te registraste, entra con tu nombre y PIN para ver ${drawn ? 'a qué fruta le regalas' : 'tu fruta'}.</p></div>`}
        <form class="card t-mint" id="login">
          <h2>Ya me registré</h2>
          <label for="lname">Tu nombre</label><input id="lname" maxlength="40" required>
          <label for="lpin">Tu PIN</label><input id="lpin" inputmode="numeric" maxlength="6" required>
          <div class="actions"><button class="mint">Entrar</button></div>
          <p class="err" id="lerr"></p>
        </form>
      </div>`;
    } else {
      main = `<div class="grid2">
        <div class="card reveal t-lav" id="mine"></div>
        <div class="card ${drawn ? 'target' : 't-peach'}" id="target"></div>
      </div>
      <div class="card t-pink" style="margin-top:22px">
        <h2>Mi lista de deseos</h2>
        <p class="muted small">Agrega todas las opciones que quieras; así quien te regale tiene de dónde escoger. Recuerda el tope de <b id="bud"></b>.</p>
        <div class="wishes" id="mylist"></div>
        <form id="wform" style="margin-top:18px">
          <h3 id="wtitle">Agregar un regalo</h3>
          <label for="wname">¿Qué te gustaría?</label><input id="wname" maxlength="80" placeholder="Ej. Taza de gatito" required>
          <label for="wdesc">Descripción <span class="muted">(color, talla, modelo…)</span></label><textarea id="wdesc" maxlength="500"></textarea>
          <label for="wurl">Enlace de referencia <span class="muted">(opcional)</span></label><input id="wurl" type="text" inputmode="url" autocomplete="off" placeholder="https://…">
          <label for="wimg">Imagen de referencia <span class="muted">(opcional)</span></label><input id="wimg" type="file" accept="image/*">
          <div id="wprev"></div>
          <div class="actions"><button id="wsave">Guardar regalo</button><button type="button" class="ghost" id="wcancel" hidden>Cancelar edición</button></div>
          <p class="err" id="werr"></p>
        </form>
      </div>`;
    }
    app.innerHTML = `
      <section class="band hero"><div class="wrap" id="head"></div></section>
      <section class="band"><div class="wrap">
        ${main}
        <div id="host"></div>
        <div class="allhead"><h2>Lo que piden las frutas</h2><input id="q" type="search" placeholder="Buscar una fruta…" aria-label="Buscar una fruta"></div>
        <div class="fruits" id="all"></div>
        ${S.me ? `<p style="margin-top:24px"><button class="link" id="logout">No soy esta fruta / salir</button></p>` : ''}
      </div></section>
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

  // Partes que se actualizan en vivo.
  function paint() {
    const { room, members, wishes } = S.data;
    const taken = room.taken || [];
    const drawn = room.status === 'drawn';
    const closed = Date.now() >= room.deadline;
    const link = `${location.origin}${location.pathname}#/sala/${code}`;
    $('#head').innerHTML = `
      <p class="sub">Fruta secreta</p>
      <h1>${esc(room.name)}</h1>
      <div class="chips">
        <span class="chip pk">Tope ${esc(money(room.budget, room.currency))}</span>
        <span class="chip lv">Sorteo: ${esc(fmtDate(room.deadline))}</span>
        <span class="chip mn">${drawn ? 'Sorteo hecho' : closed ? (taken.length < 3 ? 'Faltan frutas para sortear (mínimo 3)' : 'Sorteando…') : `Faltan <span id="cd">${countdown(room.deadline)}</span>`}</span>
      </div>
      <div class="meter" role="img" aria-label="${taken.length} de ${room.max} frutas"><i style="width:${Math.min(100, taken.length / room.max * 100)}%"></i></div>
      <p class="small muted" style="margin:6px 0 0"><b>${taken.length} de ${room.max}</b> frutas registradas</p>
      ${taken.length ? `<div class="garland">${taken.map(id => badge(id)).join('')}</div>` : ''}
      <div class="codebox"><span class="small muted">Código</span><span class="code">${esc(code)}</span><button type="button" class="lav" id="copy">Copiar invitación</button></div>`;
    $('#copy').onclick = async () => {
      const text = `¡Únete a la fruta secreta "${room.name}"! Código: ${code}\n${link}`;
      try { await navigator.clipboard.writeText(text); toast('Invitación copiada'); } catch { toast(`Código: ${code}`); }
    };

    const byFruit = id => wishes.filter(w => w.fruit === id).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

    if (S.me) {
      $('#mine').innerHTML = `<p class="muted" style="margin:0">Eres</p>${badge(S.me, 'big')}<p class="youare">${esc(fname(S.me))}</p>
        <p class="muted small" style="margin:0">${drawn ? 'Alguien te va a regalar algo de tu lista.' : 'Nadie sabe que eres tú. Arma tu lista de deseos.'}</p>`;
      const t = $('#target');
      if (drawn) {
        const to = room.pairs?.[S.me];
        t.innerHTML = to ? `<p class="muted" style="margin:0">Tu fruta secreta es</p>
          <div class="fhead">${badge(to, 'big')}<h2 style="margin:0">${esc(fname(to))}</h2></div>
          <p class="muted small">Tope: ${esc(money(room.budget, room.currency))}. ¡Que no se entere!</p>
          <div class="wishes">${byFruit(to).map(w => wishHTML(w, false)).join('') || '<p class="empty-note">Todavía no ha agregado regalos. Revisa más tarde.</p>'}</div>`
          : `<h2>No entraste al sorteo</h2><p class="muted">Te registraste después del sorteo.</p>`;
      } else {
        t.innerHTML = `<h2>Tu fruta secreta</h2><p class="muted">Se revelará el ${esc(fmtDate(room.deadline))}.</p>
          ${closed ? '' : `<p class="count" id="cd2">${countdown(room.deadline)}</p>`}
          <p class="muted small">Ese día el sorteo se hace solo y a nadie le toca su propia fruta.</p>`;
      }
      $('#bud').textContent = money(room.budget, room.currency);
      const mine = byFruit(S.me);
      $('#mylist').innerHTML = mine.map(w => wishHTML(w, true)).join('') || '<p class="empty-note">Aún no agregas regalos. ¡Pide lo que quieras!</p>';
    }

    // Panel del anfitrión
    if (S.isHost) {
      const names = members.map(m => m.name).sort((a, b) => a.localeCompare(b, 'es'));
      $('#host').innerHTML = `<div class="card t-mint" style="margin-top:22px">
        <h2>Panel de quien organiza</h2>
        <p class="muted small">Solo este navegador ve esto. Ves quién se registró, pero no qué fruta es cada quien.</p>
        ${names.length ? `<ul class="names">${names.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : '<p class="empty-note">Nadie se ha registrado todavía.</p>'}
        ${drawn ? `<p><b>Sorteo hecho.</b></p>` : `<div class="actions"><button type="button" id="drawNow" ${taken.length < 3 ? 'disabled' : ''}>Sortear ahora</button></div>
          <p class="muted small">${taken.length < 3 ? 'Se necesitan al menos 3 frutas.' : 'Si no, el sorteo se hará solo en la fecha.'}</p>`}
      </div>`;
      const d = $('#drawNow');
      if (d) d.onclick = async () => {
        if (d.dataset.sure !== '1') { d.dataset.sure = '1'; d.textContent = 'Toca otra vez para confirmar'; return; }
        d.disabled = true;
        try { await store.draw(code); toast('¡Sorteo hecho!'); } catch (e) { toast(e.user ? e.message : 'No se pudo sortear'); d.disabled = false; }
      };
    } else $('#host').innerHTML = '';

    paintAll();
  }

  function paintAll() {
    const { room, wishes } = S.data;
    const taken = room.taken || [];
    const byFruit = id => wishes.filter(w => w.fruit === id).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    const q = nameKey($('#q')?.value || '');
    const shown = taken.filter(id => !q || nameKey(fname(id)).includes(q));
    $('#all').innerHTML = !taken.length ? '<p class="empty-note">Aún no hay frutas en la sala. ¡Sé la primera!</p>'
      : !shown.length ? '<p class="empty-note">Ninguna fruta con ese nombre.</p>' : shown.map(id => {
      const ws = byFruit(id);
      return `<div class="card"><div class="fhead">${badge(id)}<h3 style="margin:0">${esc(fname(id))}${id === S.me ? ' <span class="muted small">(tú)</span>' : ''}</h3></div>
        <div class="wishes">${ws.map(w => wishHTML(w, false)).join('') || '<p class="empty-note">Todavía sin regalos.</p>'}</div></div>`;
    }).join('');
  }

  function bind() {
    $('#q').oninput = paintAll;
    app.onclick = e => {
      const z = e.target.closest('[data-zoom]');
      if (z) { const d = $('#zoom'); $('img', d).src = z.src; d.showModal(); return; }
      if (e.target.id === 'zoom') e.target.close();
    };
    const reg = $('#reg');
    if (reg) reg.onsubmit = async e => {
      e.preventDefault();
      const name = $('#rname').value.trim(), pin = $('#rpin').value.trim();
      if (!/^\d{4,6}$/.test(pin)) { $('#rerr').textContent = 'El PIN debe tener de 4 a 6 números.'; return; }
      const btn = e.submitter; btn.disabled = true; $('#rerr').textContent = '';
      const pinHash = await hash(`${code}:${pin}`);
      const spin = startReveal();
      try {
        const fruit = await store.join(code, { name, nameKey: nameKey(name), pinHash });
        await spin.land(fruit);
        S.me = fruit; ls.set(`fs-me-${code}`, fruit);
        render();
      } catch (err) {
        spin.cancel();
        $('#rerr').textContent = err.user ? err.message : 'Algo falló, intenta otra vez.'; console.error(err); btn.disabled = false;
      }
    };
    const login = $('#login');
    if (login) login.onsubmit = async e => {
      e.preventDefault();
      const m = await store.findMember(code, nameKey($('#lname').value));
      if (!m || m.pinHash !== await hash(`${code}:${$('#lpin').value.trim()}`)) { $('#lerr').textContent = 'Nombre o PIN incorrectos.'; return; }
      S.me = m.fruit; ls.set(`fs-me-${code}`, m.fruit); render();
    };
    const lo = $('#logout');
    if (lo) lo.onclick = () => { S.me = null; ls.del(`fs-me-${code}`); render(); };

    const wf = $('#wform');
    if (!wf) return;
    const resetForm = () => {
      wf.reset(); S.editing = null; S.newImg = undefined;
      $('#wprev').innerHTML = ''; $('#wtitle').textContent = 'Agregar un regalo'; $('#wcancel').hidden = true;
    };
    const showPrev = src => { $('#wprev').innerHTML = src ? `<img class="preview" src="${esc(src)}" alt="Vista previa"><button type="button" class="link" id="wrm">Quitar imagen</button>` : ''; const rm = $('#wrm'); if (rm) rm.onclick = () => { S.newImg = null; $('#wimg').value = ''; showPrev(''); }; };
    $('#wimg').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { S.newImg = await shrinkImage(f); showPrev(S.newImg); } catch (err) { $('#werr').textContent = err.message; }
    };
    $('#wcancel').onclick = resetForm;
    $('#mylist').onclick = async e => {
      const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
      if (ed) {
        const w = S.data.wishes.find(x => x.id === ed.dataset.edit); if (!w) return;
        S.editing = w.id; S.newImg = undefined;
        $('#wname').value = w.title; $('#wdesc').value = w.desc || ''; $('#wurl').value = w.url || '';
        showPrev(w.img); $('#wtitle').textContent = 'Editar regalo'; $('#wcancel').hidden = false;
        wf.scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#wname').focus();
      }
      if (del) {
        if (del.dataset.sure !== '1') { del.dataset.sure = '1'; del.textContent = '¿Seguro?'; return; }
        await store.deleteWish(code, del.dataset.del); toast('Regalo borrado');
        if (S.editing === del.dataset.del) resetForm();
      }
    };
    wf.onsubmit = async e => {
      e.preventDefault();
      const btn = $('#wsave'); btn.disabled = true; $('#werr').textContent = '';
      const rawUrl = $('#wurl').value.trim();
      const url = cleanUrl(rawUrl);
      if (rawUrl && !url) { $('#werr').textContent = 'Ese enlace no parece válido.'; btn.disabled = false; return; }
      const data = { title: $('#wname').value.trim(), desc: $('#wdesc').value.trim(), url };
      if (S.newImg !== undefined) data.img = S.newImg || '';
      try {
        if (S.editing) { await store.updateWish(code, S.editing, data); toast('Regalo actualizado'); }
        else { await store.addWish(code, { ...data, img: data.img || '', fruit: S.me }); toast('Regalo agregado'); }
        resetForm();
      } catch (err) { $('#werr').textContent = 'No se pudo guardar. Prueba con una imagen más pequeña.'; console.error(err); }
      btn.disabled = false;
    };
  }

  // Animación de "¿qué fruta soy?": las frutas giran y cae la tuya.
  function startReveal() {
    S.revealing = true;
    const box = $('#reg');
    const overlay = document.createElement('div');
    overlay.className = 'reveal';
    overlay.innerHTML = `<p class="muted" style="margin:0">Buscando tu fruta…</p><span class="rv">${badge(FRUITS[0].id, 'big spin')}</span><h2 class="rvn" style="margin:0">&nbsp;</h2>`;
    box.replaceChildren(overlay);
    const rv = $('.rv', overlay);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shuffleOnce = () => { rv.innerHTML = badge(FRUITS[Math.floor(Math.random() * FRUITS.length)].id, 'big spin'); };
    const timer = reduce ? null : setInterval(shuffleOnce, 90);
    const started = Date.now();
    return {
      land(fruit) {
        return new Promise(res => {
          setTimeout(() => {
            clearInterval(timer);
            rv.innerHTML = badge(fruit, 'big land');
            $('.rvn', overlay).textContent = `¡Eres ${fname(fruit)}!`;
            setTimeout(() => { S.revealing = false; res(); }, 1800);
          }, Math.max(0, (reduce ? 300 : 1800) - (Date.now() - started)));
        });
      },
      cancel() { clearInterval(timer); S.revealing = false; S.key = ''; render(); },
    };
  }
}

/* ---------------- Rutas ---------------- */
function route() {
  if (stopWatch) { stopWatch(); stopWatch = null; }
  if (tick) { clearInterval(tick); tick = null; }
  const m = location.hash.match(/^#\/sala\/([A-Z0-9]{6})$/i);
  if (m) viewRoom(m[1].toUpperCase()); else viewHome();
  window.scrollTo(0, 0);
}

{
  openStore().then(s => {
    store = s;
    $('#mode').hidden = !s.isDemo;
    $('.brand .dot').outerHTML = badge('fresa');
    window.addEventListener('hashchange', route);
    route();
  });
}
