// Capa de datos. Con configuración de Firebase usa Auth + Firestore;
// sin ella, un modo demo que guarda todo en este navegador.
import { firebaseConfig } from './firebase-config.js?v=20';
import { FRUITS } from './fruits.js?v=20';
import { AVATARS } from './avatars.js?v=20';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
export const USER_RE = /^[a-z0-9_.]{3,20}$/;
const EMAIL_DOMAIN = 'usuarios.fruta-secreta.app';

export function err(msg) { const e = new Error(msg); e.user = true; return e; }
const randomAvatar = () => AVATARS[Math.floor(Math.random() * AVATARS.length)].id;

// Primero se reparten las 20 frutas más conocidas; cuando se acaban,
// las siguientes 20, y así.
function pickFruit(taken) {
  for (let t = 0; t < FRUITS.length; t += 20) {
    const free = FRUITS.slice(t, t + 20).filter(f => !taken.includes(f.id));
    if (free.length) return free[Math.floor(Math.random() * free.length)].id;
  }
  throw err('Ya no quedan frutas libres.');
}

// Baraja y forma un solo círculo: cada fruta regala a la siguiente,
// así nadie se toca a sí mismo.
export function makePairs(ids) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  const pairs = {};
  a.forEach((id, i) => { pairs[id] = a[(i + 1) % a.length]; });
  return pairs;
}

function checkJoin(room, now) {
  if (!room) throw err('No existe una sala con ese código.');
  if (room.status === 'drawn' || now >= room.deadline) throw err('Esta sala ya cerró: se acabó el tiempo y ya nadie más puede entrar.');
  if ((room.taken || []).length >= room.max) throw err('La sala está llena.');
}

async function sha(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const AUTH_ERR = {
  'auth/email-already-in-use': 'Ese usuario ya existe, elige otro.',
  'auth/invalid-credential': 'Usuario o contraseña incorrectos.',
  'auth/invalid-login-credentials': 'Usuario o contraseña incorrectos.',
  'auth/wrong-password': 'Usuario o contraseña incorrectos.',
  'auth/user-not-found': 'Usuario o contraseña incorrectos.',
  'auth/invalid-email': 'Ese usuario no es válido.',
  'auth/weak-password': 'La contraseña debe tener al menos 4 caracteres.',
  'auth/too-many-requests': 'Demasiados intentos. Espera un ratito y vuelve a probar.',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet.',
  'auth/operation-not-allowed': 'El inicio de sesión no está activado en Firebase.',
};
// Firebase pide mínimo 6 caracteres; con este prefijo se puede usar
// cualquier contraseña de 4 caracteres o más.
const secret = p => `fruta-secreta:${p}`;
// El usuario puede llevar espacios, emojis o símbolos ("Fresita :3"). Para Firebase
// se convierte en un identificador seguro; mayúsculas y minúsculas dan igual.
const cleanUser = u => u.trim().replace(/\s+/g, ' ');
const loginId = async u => 'u' + (await sha(cleanUser(u).toLowerCase())).slice(0, 40);
const authErr = e => (AUTH_ERR[e?.code] ? err(AUTH_ERR[e.code]) : e);

const userKey = async u => sha(cleanUser(u).toLowerCase());
export const chatId = (a, b) => [a, b].sort().join('_');

/* ---------- Lógica del juego (igual para Firebase y demo) ---------- */
function domain({ db, auth }) {
  const roomP = c => `rooms/${c}`;
  const card = p => ({ uid: p.uid, username: p.username, name: p.name, avatar: p.avatar, tag: p.tag || null });
  const publish = async p => {
    await db.set(`usernames/${await userKey(p.username)}`, card(p));
    if (p.tag) await db.set(`tags/${p.tag}`, card(p));
  };
  // Id al azar de 4 números (#1234) que nadie más tenga.
  const claimTag = async uid => {
    for (let i = 0; i < 40; i++) {
      const tag = String(i < 30 ? 1000 + Math.floor(Math.random() * 9000) : 10000 + Math.floor(Math.random() * 90000));
      const ok = await db.tx(async t => {
        if (await t.get(`tags/${tag}`)) return false;
        t.set(`tags/${tag}`, { uid });
        return true;
      });
      if (ok) return tag;
    }
    throw err('No se pudo crear tu id, intenta otra vez.');
  };
  let signing = null;

  return {
    isDemo: db.isDemo,

    onAuth(cb) {
      return auth.onChange(async u => {
        if (!u) return cb(null);
        if (signing) await signing.catch(() => {});
        let p = await db.get(`users/${u.uid}`).catch(() => null);
        // Recién creada la cuenta, el perfil puede tardar un poquito en guardarse.
        for (let i = 0; !p && i < 6; i++) {
          await new Promise(r => setTimeout(r, 400));
          p = await db.get(`users/${u.uid}`).catch(() => null);
        }
        if (!p) {
          p = { username: u.username, name: u.username, avatar: randomAvatar(), createdAt: Date.now() };
          await db.set(`users/${u.uid}`, p).catch(() => {});
        }
        // Cuentas sin id (#1234) reciben uno.
        if (!p.tag) {
          try { p.tag = await claimTag(u.uid); await db.update(`users/${u.uid}`, { tag: p.tag }); }
          catch (e) { console.error(e); }
        }
        // Ficha pública para que te puedan buscar como amigo.
        publish({ uid: u.uid, ...p }).catch(e => console.error(e));
        cb({ uid: u.uid, ...p });
      });
    },

    async signUp({ username, name, password }) {
      username = cleanUser(username);
      name = name.trim();
      if (!name) throw err('Escribe tu nombre.');
      if ([...username].length < 3 || [...username].length > 20) throw err('El usuario debe tener de 3 a 20 caracteres.');
      if (password.length < 4) throw err('La contraseña debe tener al menos 4 caracteres.');
      signing = (async () => {
        const uid = await auth.signUp(await loginId(username), secret(password));
        await db.set(`users/${uid}`, { username, name, avatar: randomAvatar(), createdAt: Date.now() });
        const tag = await claimTag(uid).catch(() => null);
        if (tag) await db.update(`users/${uid}`, { tag });
      })();
      try { await signing; } catch (e) { throw authErr(e); } finally { signing = null; }
    },

    async signIn({ username, password }) {
      username = cleanUser(username);
      const key = username.toLowerCase();
      // Formas de entrar, de la más nueva a las de cuentas hechas antes.
      const tries = [[await loginId(username), secret(password)]];
      if (USER_RE.test(key)) {
        tries.push([key, secret(password)]);
        if (password.length >= 6) tries.push([key, password]);
      }
      let first;
      for (const [id, p] of tries) {
        try { await auth.signIn(id, p); return; } catch (e) { first ??= e; }
      }
      throw authErr(first);
    },

    signOut: () => auth.signOut(),

    async saveProfile(uid, { name, avatar }) {
      await db.update(`users/${uid}`, { name, avatar });
      const p = await db.get(`users/${uid}`);
      if (p) await publish({ uid, ...p }).catch(() => {});
      // Que tus amigos vean tu nombre y fotito nuevos.
      const fr = await db.list(`users/${uid}/friends`).catch(() => []);
      await Promise.all(fr.map(f => db.update(`users/${f.id}/friends/${uid}`, { name, avatar }).catch(() => {})));
    },

    /* ----- Amigos ----- */
    // Busca por usuario ("Fresita :3") o por id ("#1234" o "1234").
    async findUser(text) {
      text = text.trim();
      const m = text.match(/^#?\s*(\d{4,5})$/);
      if (m) {
        const t = await db.get(`tags/${m[1]}`);
        if (t?.username) return t;
      }
      const u = await db.get(`usernames/${await userKey(text.replace(/\s*#\d{4,5}$/, ''))}`);
      return u || null;
    },

    async addFriend(me, other) {
      if (other.uid === me.uid) throw err('Ese eres tú :)');
      const mine = await db.get(`users/${me.uid}/friends/${other.uid}`);
      if (mine?.status === 'friends') throw err(`Tú y ${other.name} ya son amigos.`);
      if (mine?.status === 'sent') throw err('Ya le mandaste una solicitud.');
      if (mine?.status === 'received') return this.acceptFriend(me, other.uid);
      const at = Date.now();
      await db.set(`users/${me.uid}/friends/${other.uid}`, { uid: other.uid, username: other.username, name: other.name, avatar: other.avatar, tag: other.tag || null, status: 'sent', at });
      await db.set(`users/${other.uid}/friends/${me.uid}`, { uid: me.uid, username: me.username, name: me.name, avatar: me.avatar, tag: me.tag || null, status: 'received', at });
    },

    async acceptFriend(me, otherUid) {
      const at = Date.now();
      await db.update(`users/${me.uid}/friends/${otherUid}`, { status: 'friends', at });
      await db.update(`users/${otherUid}/friends/${me.uid}`, { status: 'friends', at, name: me.name, avatar: me.avatar });
    },

    async removeFriend(me, otherUid) {
      await db.del(`users/${me.uid}/friends/${otherUid}`);
      await db.del(`users/${otherUid}/friends/${me.uid}`).catch(() => {});
    },

    watchFriends(uid, cb) {
      return db.watchCol(`users/${uid}/friends`, cb, e => { console.error(e); cb([]); });
    },

    /* ----- Mini chat ----- */
    watchChat(me, otherUid, cb) {
      return db.watchCol(`chats/${chatId(me.uid, otherUid)}/messages`,
        v => cb(v.sort((a, b) => a.at - b.at).slice(-200)), e => { console.error(e); cb([]); });
    },

    async sendMessage(me, otherUid, { text = '', invite = null }) {
      text = text.trim().slice(0, 500);
      if (!text && !invite) return;
      const at = Date.now();
      await db.add(`chats/${chatId(me.uid, otherUid)}/messages`, { from: me.uid, text, invite, at });
      const last = { text: invite ? `Invitación a "${invite.name}"` : text, from: me.uid, at };
      await db.update(`users/${me.uid}/friends/${otherUid}`, { last }).catch(() => {});
      await db.update(`users/${otherUid}/friends/${me.uid}`, { last }).catch(() => {});
    },

    async myRooms(uid) {
      const links = await db.list(`users/${uid}/rooms`);
      const rooms = await Promise.all(links.map(l => db.get(roomP(l.id)).catch(() => null)));
      return links
        .map((l, i) => ({ ...l, code: l.id, room: rooms[i] && { code: l.id, ...rooms[i] } }))
        .filter(x => x.room && (x.room.host === uid || x.room.users?.[uid]))
        .sort((a, b) => (b.at || 0) - (a.at || 0));
    },

    async createRoom(me, data) {
      for (let i = 0; i < 6; i++) {
        const code = newCode();
        const ok = await db.tx(async t => {
          if (await t.get(roomP(code))) return false;
          t.set(roomP(code), { ...data, host: me.uid, hostName: me.name, status: 'open', taken: [], users: {}, createdAt: Date.now() });
          return true;
        });
        if (ok) {
          await db.set(`users/${me.uid}/rooms/${code}`, { name: data.name, role: 'host', at: Date.now() });
          return code;
        }
      }
      throw err('No se pudo crear la sala, intenta otra vez.');
    },

    async getRoom(code) { const r = await db.get(roomP(code)); return r ? { code, ...r } : null; },

    async join(code, me) {
      const { fruit, room } = await db.tx(async t => {
        const room = await t.get(roomP(code));
        if (room?.users?.[me.uid]) return { fruit: room.users[me.uid], room };
        checkJoin(room, Date.now());
        const taken = room.taken || [];
        const fruit = pickFruit(taken);
        t.update(roomP(code), { taken: [...taken, fruit], users: { ...(room.users || {}), [me.uid]: fruit } });
        t.set(`${roomP(code)}/members/${fruit}`, { fruit, uid: me.uid, name: me.name, avatar: me.avatar, joinedAt: Date.now() });
        return { fruit, room };
      });
      await db.set(`users/${me.uid}/rooms/${code}`, { name: room.name, role: room.host === me.uid ? 'host' : 'guest', at: Date.now() });
      return fruit;
    },

    // Quien creó la sala puede quitar una fruta (antes del sorteo).
    async removeFruit(code, fruit) {
      const uid = await db.tx(async t => {
        const room = await t.get(roomP(code));
        if (!room) throw err('La sala no existe.');
        if (room.status === 'drawn') throw err('El sorteo ya se hizo, ya no se pueden quitar frutas.');
        const users = { ...(room.users || {}) };
        const uid = Object.keys(users).find(k => users[k] === fruit);
        if (uid) delete users[uid];
        t.update(roomP(code), { taken: (room.taken || []).filter(f => f !== fruit), users });
        t.del(`${roomP(code)}/members/${fruit}`);
        return uid;
      });
      const wishes = await db.list(`${roomP(code)}/wishes`);
      await Promise.all(wishes.filter(w => w.fruit === fruit).map(w => db.del(`${roomP(code)}/wishes/${w.id}`).catch(() => {})));
      if (uid) {
        const room = await db.get(roomP(code));
        if (room?.host !== uid) await db.del(`users/${uid}/rooms/${code}`).catch(() => {});
      }
    },

    watchRoom(code, cb) {
      const st = {};
      const push = () => {
        if (!('room' in st && 'members' in st && 'wishes' in st)) return;
        cb({ room: st.room && { code, ...st.room }, members: st.members, wishes: st.wishes });
      };
      const onErr = e => { console.error(e); cb({ error: e.message, room: st.room ? { code, ...st.room } : null, members: st.members || [], wishes: st.wishes || [] }); };
      const u = [
        db.watchDoc(roomP(code), v => { st.room = v; push(); }, onErr),
        db.watchCol(`${roomP(code)}/members`, v => { st.members = v; push(); }, onErr),
        db.watchCol(`${roomP(code)}/wishes`, v => { st.wishes = v; push(); }, onErr),
      ];
      return () => u.forEach(f => f());
    },

    async addWish(code, w) { await db.add(`${roomP(code)}/wishes`, { ...w, createdAt: Date.now() }); },
    async updateWish(code, id, patch) { await db.update(`${roomP(code)}/wishes/${id}`, patch); },
    async deleteWish(code, id) { await db.del(`${roomP(code)}/wishes/${id}`); },

    async draw(code) {
      await db.tx(async t => {
        const room = await t.get(roomP(code));
        if (!room || room.status === 'drawn') return;
        const taken = room.taken || [];
        if (taken.length < 2) throw err('Se necesitan al menos 2 frutas para el sorteo.');
        t.update(roomP(code), { status: 'drawn', pairs: makePairs(taken), drawnAt: Date.now() });
      });
    },

    // Solo quien creó la sala: nueva fecha y cupo. La sala se vuelve a abrir
    // y el sorteo anterior se borra, para revolver otra vez en la nueva fecha.
    async reopen(code, { deadline, max }) {
      if (!(deadline > Date.now())) throw err('La nueva fecha debe ser en el futuro.');
      await db.tx(async t => {
        const room = await t.get(roomP(code));
        if (!room) throw err('La sala no existe.');
        const taken = (room.taken || []).length;
        if (max < taken) throw err(`Ya hay ${taken} frutas; el máximo no puede ser menor.`);
        if (max > FRUITS.length) throw err(`El máximo es ${FRUITS.length}.`);
        t.update(roomP(code), { deadline, max, status: 'open', pairs: null, drawnAt: null });
      });
    },

    // Solo quien creó la sala: revolver el sorteo otra vez (o hacerlo ya).
    async redraw(code) {
      await db.tx(async t => {
        const room = await t.get(roomP(code));
        if (!room) throw err('La sala no existe.');
        const taken = room.taken || [];
        if (taken.length < 2) throw err('Se necesitan al menos 2 frutas para el sorteo.');
        let pairs = makePairs(taken);
        // Si se puede, que salga distinto al sorteo anterior.
        for (let i = 0; i < 10 && taken.length > 2 && room.pairs && JSON.stringify(pairs) === JSON.stringify(room.pairs); i++) pairs = makePairs(taken);
        t.update(roomP(code), { status: 'drawn', pairs, drawnAt: Date.now() });
      });
    },
  };
}

/* ---------- Firebase ---------- */
async function firebaseBackend() {
  const V = '10.12.2';
  const [{ initializeApp }, fs, au] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
  ]);
  const app = initializeApp(firebaseConfig);
  const fdb = fs.getFirestore(app);
  const fauth = au.getAuth(app);
  const d = p => fs.doc(fdb, p), c = p => fs.collection(fdb, p);
  const data = s => (s.exists() ? s.data() : null);
  const rows = s => s.docs.map(x => ({ id: x.id, ...x.data() }));
  const db = {
    isDemo: false,
    get: async p => data(await fs.getDoc(d(p))),
    set: (p, v) => fs.setDoc(d(p), v),
    update: (p, v) => fs.updateDoc(d(p), v),
    del: p => fs.deleteDoc(d(p)),
    add: async (p, v) => (await fs.addDoc(c(p), v)).id,
    list: async p => rows(await fs.getDocs(c(p))),
    tx: fn => fs.runTransaction(fdb, t => fn({
      get: async p => data(await t.get(d(p))),
      set: (p, v) => t.set(d(p), v),
      update: (p, v) => t.update(d(p), v),
      del: p => t.delete(d(p)),
    })),
    watchDoc: (p, cb, onErr) => fs.onSnapshot(d(p), s => cb(data(s)), onErr),
    watchCol: (p, cb, onErr) => fs.onSnapshot(c(p), s => cb(rows(s)), onErr),
  };
  const email = u => `${u}@${EMAIL_DOMAIN}`;
  const auth = {
    onChange: cb => au.onAuthStateChanged(fauth, u => cb(u ? { uid: u.uid, username: (u.email || '').split('@')[0] } : null)),
    signUp: async (u, p) => (await au.createUserWithEmailAndPassword(fauth, email(u), p)).user.uid,
    signIn: async (u, p) => { await au.signInWithEmailAndPassword(fauth, email(u), p); },
    signOut: () => au.signOut(fauth),
  };
  return { db, auth };
}

/* ---------- Modo demo (localStorage) ---------- */
function demoBackend() {
  const KEY = 'fruta-secreta-demo2', AKEY = 'fruta-secreta-demo2-me';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const listeners = new Set(), authL = new Set();
  const notify = () => listeners.forEach(f => f());
  const save = m => { localStorage.setItem(KEY, JSON.stringify(m)); setTimeout(notify); };
  const clone = v => (v == null ? null : JSON.parse(JSON.stringify(v)));
  const listOf = (m, p) => Object.keys(m)
    .filter(k => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/'))
    .map(k => ({ id: k.slice(p.length + 1), ...m[k] }));
  const ops = m => ({
    get: async p => clone(m[p]),
    set: (p, v) => { m[p] = clone(v); },
    update: (p, v) => { if (!m[p]) throw new Error('No existe ' + p); Object.assign(m[p], clone(v)); },
    del: p => { delete m[p]; },
  });
  const watch = (read, cb) => {
    let last;
    const f = () => { const v = JSON.stringify(read(load()) ?? null); if (v !== last) { last = v; cb(JSON.parse(v)); } };
    listeners.add(f); setTimeout(f);
    return () => listeners.delete(f);
  };
  const db = {
    isDemo: true,
    get: async p => clone(load()[p]),
    set: async (p, v) => { const m = load(); m[p] = clone(v); save(m); },
    update: async (p, v) => { const m = load(); ops(m).update(p, v); save(m); },
    del: async p => { const m = load(); delete m[p]; save(m); },
    add: async (p, v) => { const m = load(); const id = Math.random().toString(36).slice(2, 12); m[`${p}/${id}`] = clone(v); save(m); return id; },
    list: async p => clone(listOf(load(), p)),
    tx: async fn => { const m = load(); const out = await fn(ops(m)); save(m); return out; },
    watchDoc: (p, cb) => watch(m => m[p], cb),
    watchCol: (p, cb) => watch(m => listOf(m, p), cb),
  };
  const current = () => { try { return JSON.parse(localStorage.getItem(AKEY)); } catch { return null; } };
  const authNotify = () => { const u = current(); authL.forEach(f => f(u)); };
  const setCur = u => { if (u) localStorage.setItem(AKEY, JSON.stringify(u)); else localStorage.removeItem(AKEY); setTimeout(authNotify); };
  window.addEventListener('storage', e => { if (e.key === KEY) notify(); if (e.key === AKEY) authNotify(); });
  const fail = code => Object.assign(new Error(code), { code });
  const auth = {
    onChange: cb => { authL.add(cb); setTimeout(() => cb(current())); return () => authL.delete(cb); },
    signUp: async (u, p) => {
      const m = load(); const acc = m._auth || {};
      if (acc[u]) throw fail('auth/email-already-in-use');
      const uid = 'u' + Math.random().toString(36).slice(2, 12);
      acc[u] = { uid, h: await sha(`${u}:${p}`) }; m._auth = acc; save(m);
      setCur({ uid, username: u });
      return uid;
    },
    signIn: async (u, p) => {
      const a = (load()._auth || {})[u];
      if (!a || a.h !== await sha(`${u}:${p}`)) throw fail('auth/invalid-credential');
      setCur({ uid: a.uid, username: u });
    },
    signOut: async () => setCur(null),
  };
  return { db, auth };
}

export async function openStore() {
  const forceDemo = new URLSearchParams(location.search).has('demo');
  if (!forceDemo && firebaseConfig && firebaseConfig.projectId) {
    try { return domain(await firebaseBackend()); } catch (e) { console.error('Firebase no cargó, usando modo demo', e); }
  }
  return domain(demoBackend());
}
