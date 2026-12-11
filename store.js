// Capa de datos: Firebase Firestore si hay configuración, si no, modo demo (localStorage).
import { firebaseConfig } from './firebase-config.js';
import { FRUITS } from './fruits.js';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');

function err(msg) { const e = new Error(msg); e.user = true; return e; }

// Elige una fruta libre al azar.
function pickFruit(taken) {
  const free = FRUITS.filter(f => !taken.includes(f.id));
  if (!free.length) throw err('Ya no quedan frutas libres.');
  return free[Math.floor(Math.random() * free.length)].id;
}

// Baraja y forma un solo círculo: cada fruta regala a la siguiente.
// Así nadie se puede tocar a sí mismo.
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
  if (room.status === 'drawn') throw err('El sorteo de esta sala ya se hizo.');
  if (now >= room.deadline) throw err('El registro de esta sala ya cerró.');
  if ((room.taken || []).length >= room.max) throw err('La sala está llena.');
}

function checkDraw(room) {
  if (!room || room.status === 'drawn') return null;
  const taken = room.taken || [];
  if (taken.length < 3) throw err('Se necesitan al menos 3 frutas para el sorteo.');
  return makePairs(taken);
}

/* ---------------- Modo demo (localStorage) ---------------- */
function demoStore() {
  const KEY = 'fruta-secreta-demo';
  const listeners = new Set();
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { rooms: {} }; } catch { return { rooms: {} }; } };
  const save = db => { localStorage.setItem(KEY, JSON.stringify(db)); listeners.forEach(f => f()); };
  window.addEventListener('storage', e => { if (e.key === KEY) listeners.forEach(f => f()); });
  const snap = code => {
    const r = load().rooms[code];
    if (!r) return { room: null, members: [], wishes: [] };
    const { members = {}, wishes = {}, ...room } = r;
    return { room: { code, ...room }, members: Object.values(members), wishes: Object.entries(wishes).map(([id, w]) => ({ id, ...w })) };
  };
  const mutate = (code, fn) => { const db = load(); const r = db.rooms[code]; const out = fn(r, db); save(db); return out; };
  return {
    isDemo: true,
    async createRoom(data) {
      const db = load(); let code; do code = newCode(); while (db.rooms[code]);
      db.rooms[code] = { ...data, status: 'open', taken: [], createdAt: Date.now(), members: {}, wishes: {} };
      save(db); return code;
    },
    async getRoom(code) { return snap(code).room; },
    watch(code, cb) {
      const f = () => cb(snap(code)); listeners.add(f); f();
      return () => listeners.delete(f);
    },
    async join(code, member) {
      return mutate(code, r => {
        checkJoin(r && { ...r }, Date.now());
        if (Object.values(r.members).some(m => m.nameKey === member.nameKey)) throw err('Ese nombre ya está registrado en la sala. Usa "Ya me registré".');
        const fruit = pickFruit(r.taken);
        r.taken.push(fruit);
        r.members[fruit] = { ...member, fruit, joinedAt: Date.now() };
        return fruit;
      });
    },
    async findMember(code, nameKey) { return snap(code).members.find(m => m.nameKey === nameKey) || null; },
    async addWish(code, w) { mutate(code, r => { r.wishes[Math.random().toString(36).slice(2, 12)] = { ...w, createdAt: Date.now() }; }); },
    async updateWish(code, id, patch) { mutate(code, r => { Object.assign(r.wishes[id], patch); }); },
    async deleteWish(code, id) { mutate(code, r => { delete r.wishes[id]; }); },
    async draw(code) {
      mutate(code, r => { const pairs = checkDraw(r); if (pairs) Object.assign(r, { status: 'drawn', pairs, drawnAt: Date.now() }); });
    },
  };
}

/* ---------------- Firebase Firestore ---------------- */
async function firebaseStore() {
  const V = '10.12.2';
  const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const fs = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const { getFirestore, doc, collection, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, onSnapshot, runTransaction, query, where } = fs;
  const db = getFirestore(initializeApp(firebaseConfig));
  const roomRef = code => doc(db, 'rooms', code);
  const members = code => collection(db, 'rooms', code, 'members');
  const wishes = code => collection(db, 'rooms', code, 'wishes');

  return {
    isDemo: false,
    async createRoom(data) {
      for (let i = 0; i < 5; i++) {
        const code = newCode();
        const ok = await runTransaction(db, async tx => {
          if ((await tx.get(roomRef(code))).exists()) return false;
          tx.set(roomRef(code), { ...data, status: 'open', taken: [], createdAt: Date.now() });
          return true;
        });
        if (ok) return code;
      }
      throw err('No se pudo crear la sala, intenta otra vez.');
    },
    async getRoom(code) { const s = await getDoc(roomRef(code)); return s.exists() ? { code, ...s.data() } : null; },
    watch(code, cb) {
      const state = { room: null, members: [], wishes: [] };
      const got = new Set();
      const set = (k, v) => { state[k] = v; got.add(k); if (got.size === 3) cb({ ...state }); };
      const onErr = e => { console.error(e); cb({ ...state, error: e.message }); };
      const u = [
        onSnapshot(roomRef(code), s => set('room', s.exists() ? { code, ...s.data() } : null), onErr),
        onSnapshot(members(code), s => set('members', s.docs.map(d => d.data())), onErr),
        onSnapshot(wishes(code), s => set('wishes', s.docs.map(d => ({ id: d.id, ...d.data() }))), onErr),
      ];
      return () => u.forEach(f => f());
    },
    async join(code, member) {
      const dup = await getDocs(query(members(code), where('nameKey', '==', member.nameKey)));
      if (!dup.empty) throw err('Ese nombre ya está registrado en la sala. Usa "Ya me registré".');
      return runTransaction(db, async tx => {
        const s = await tx.get(roomRef(code));
        const room = s.exists() ? s.data() : null;
        checkJoin(room, Date.now());
        const fruit = pickFruit(room.taken || []);
        tx.update(roomRef(code), { taken: [...(room.taken || []), fruit] });
        tx.set(doc(members(code), fruit), { ...member, fruit, joinedAt: Date.now() });
        return fruit;
      });
    },
    async findMember(code, nameKey) {
      const s = await getDocs(query(members(code), where('nameKey', '==', nameKey)));
      return s.empty ? null : s.docs[0].data();
    },
    async addWish(code, w) { await addDoc(wishes(code), { ...w, createdAt: Date.now() }); },
    async updateWish(code, id, patch) { await updateDoc(doc(wishes(code), id), patch); },
    async deleteWish(code, id) { await deleteDoc(doc(wishes(code), id)); },
    async draw(code) {
      await runTransaction(db, async tx => {
        const s = await tx.get(roomRef(code));
        const pairs = checkDraw(s.exists() ? s.data() : null);
        if (pairs) tx.update(roomRef(code), { status: 'drawn', pairs, drawnAt: Date.now() });
      });
    },
  };
}

export async function openStore() {
  if (firebaseConfig && firebaseConfig.projectId) {
    try { return await firebaseStore(); } catch (e) { console.error('Firebase no cargó, usando modo demo', e); }
  }
  return demoStore();
}
