// Fotitos de perfil kawaii (animalitos y cositas, nada de frutas).
const P = '#5b3a5e';
const O = `stroke="${P}" stroke-width="3" stroke-linejoin="round"`;

function eyes(y, g, cx = 50) {
  return `<circle cx="${cx - g}" cy="${y}" r="4.3" fill="${P}"/><circle cx="${cx + g}" cy="${y}" r="4.3" fill="${P}"/>
  <circle cx="${cx - g + 1.4}" cy="${y - 1.5}" r="1.4" fill="#fff"/><circle cx="${cx + g + 1.4}" cy="${y - 1.5}" r="1.4" fill="#fff"/>`;
}
function blush(y, g, cx = 50) {
  return `<ellipse cx="${cx - g - 5}" cy="${y}" rx="5" ry="3" fill="#ff8fb5" opacity=".55"/><ellipse cx="${cx + g + 5}" cy="${y}" rx="5" ry="3" fill="#ff8fb5" opacity=".55"/>`;
}
const smile = (y, cx = 50) => `<path d="M${cx - 5} ${y} q2.5 3.5 5 0 q2.5 3.5 5 0" fill="none" stroke="${P}" stroke-width="2.4" stroke-linecap="round"/>`;
const face = (y, g = 13) => eyes(y, g) + blush(y + 9, g) + smile(y + 6);

function star(cx, cy, R, r) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(cx + k * Math.cos(a)).toFixed(1)} ${(cy + k * Math.sin(a)).toFixed(1)}`;
  }
  return d + 'Z';
}

const ART = {
  gato: `<path d="M22 46 L25 14 L46 32Z M78 46 L75 14 L54 32Z" fill="#ffc98f" ${O}/><path d="M28 36 L28 23 L38 31Z M72 36 L72 23 L62 31Z" fill="#ffb3cb"/>
    <circle cx="50" cy="58" r="30" fill="#ffc98f" ${O}/>${face(57)}
    <path d="M18 62 h10 M18 68 h10 M72 62 h10 M72 68 h10" stroke="${P}" stroke-width="2" stroke-linecap="round"/>`,
  conejo: `<ellipse cx="38" cy="26" rx="8" ry="21" fill="#fff" ${O}/><ellipse cx="62" cy="26" rx="8" ry="21" fill="#fff" ${O}/>
    <ellipse cx="38" cy="27" rx="3.5" ry="13" fill="#ffc4d6"/><ellipse cx="62" cy="27" rx="3.5" ry="13" fill="#ffc4d6"/>
    <circle cx="50" cy="63" r="27" fill="#fff" ${O}/>${face(62, 11)}`,
  oso: `<circle cx="27" cy="34" r="11" fill="#e2b48c" ${O}/><circle cx="73" cy="34" r="11" fill="#e2b48c" ${O}/>
    <circle cx="27" cy="34" r="5" fill="#f6d3b5"/><circle cx="73" cy="34" r="5" fill="#f6d3b5"/>
    <circle cx="50" cy="60" r="30" fill="#e2b48c" ${O}/><ellipse cx="50" cy="71" rx="13" ry="10" fill="#f6d3b5"/>
    ${eyes(55, 14)}${blush(64, 14)}<ellipse cx="50" cy="67" rx="4.5" ry="3.2" fill="${P}"/>${smile(72)}`,
  panda: `<circle cx="27" cy="34" r="11" fill="${P}"/><circle cx="73" cy="34" r="11" fill="${P}"/>
    <circle cx="50" cy="60" r="30" fill="#fff" ${O}/>
    <ellipse cx="36" cy="58" rx="8" ry="10" transform="rotate(25 36 58)" fill="${P}"/><ellipse cx="64" cy="58" rx="8" ry="10" transform="rotate(-25 64 58)" fill="${P}"/>
    <circle cx="37" cy="57" r="3.5" fill="#fff"/><circle cx="63" cy="57" r="3.5" fill="#fff"/>${blush(70, 15)}
    <ellipse cx="50" cy="68" rx="4" ry="3" fill="${P}"/>${smile(73)}`,
  rana: `<circle cx="31" cy="38" r="13" fill="#9fdcbf" ${O}/><circle cx="69" cy="38" r="13" fill="#9fdcbf" ${O}/>
    <ellipse cx="50" cy="64" rx="35" ry="25" fill="#9fdcbf" ${O}/>
    <circle cx="31" cy="38" r="7" fill="#fff"/><circle cx="69" cy="38" r="7" fill="#fff"/>${eyes(39, 19)}
    ${blush(64, 20)}<path d="M36 64 Q50 76 64 64" fill="none" stroke="${P}" stroke-width="2.6" stroke-linecap="round"/>`,
  zorro: `<path d="M20 50 L23 14 L46 34Z M80 50 L77 14 L54 34Z" fill="#ffb27a" ${O}/><path d="M27 38 L27 24 L38 33Z M73 38 L73 24 L62 33Z" fill="#fff"/>
    <circle cx="50" cy="60" r="30" fill="#ffb27a"/>
    <path d="M21 62 Q36 58 50 74 Q64 58 79 62 Q74 88 50 90 Q26 88 21 62Z" fill="#fff"/>
    <circle cx="50" cy="60" r="30" fill="none" ${O}/>${eyes(55, 13)}${blush(64, 13)}<ellipse cx="50" cy="72" rx="4" ry="3" fill="${P}"/>`,
  pinguino: `<circle cx="50" cy="56" r="32" fill="#8ea2d6" ${O}/><ellipse cx="50" cy="64" rx="23" ry="21" fill="#fff"/>
    ${eyes(57, 10)}${blush(66, 12)}<path d="M44 65 L56 65 L50 72Z" fill="#ffcf6b" stroke="${P}" stroke-width="2" stroke-linejoin="round"/>`,
  pollito: `<path d="M48 30 q-4 -14 6 -12 q-7 4 -1 12" fill="#fff1a8" ${O}/><circle cx="50" cy="58" r="30" fill="#fff1a8" ${O}/>
    ${eyes(54, 12)}${blush(63, 13)}<path d="M44 61 L56 61 L50 68Z" fill="#ffb27a" stroke="${P}" stroke-width="2" stroke-linejoin="round"/>`,
  koala: `<circle cx="24" cy="40" r="16" fill="#c9ccd8" ${O}/><circle cx="76" cy="40" r="16" fill="#c9ccd8" ${O}/>
    <circle cx="24" cy="40" r="9" fill="#f3d6e2"/><circle cx="76" cy="40" r="9" fill="#f3d6e2"/>
    <circle cx="50" cy="60" r="29" fill="#c9ccd8" ${O}/>${eyes(54, 15)}${blush(66, 15)}<ellipse cx="50" cy="65" rx="7" ry="9" fill="${P}"/>`,
  cerdito: `<path d="M24 40 L26 20 L42 32Z M76 40 L74 20 L58 32Z" fill="#ffc4d6" ${O}/>
    <circle cx="50" cy="60" r="30" fill="#ffc4d6" ${O}/>${eyes(53, 14)}${blush(62, 16)}
    <ellipse cx="50" cy="69" rx="12" ry="8" fill="#ff9bbd" ${O}/><ellipse cx="46" cy="69" rx="2" ry="3" fill="${P}"/><ellipse cx="54" cy="69" rx="2" ry="3" fill="${P}"/>`,
  fantasma: `<path d="M22 88 L22 50 A28 28 0 0 1 78 50 L78 88 L69 80 L60 88 L50 80 L40 88 L31 80Z" fill="#fff" ${O}/>${face(52, 11)}`,
  hongo: `<rect x="34" y="52" width="32" height="36" rx="13" fill="#fff6e8" ${O}/>
    <path d="M12 58 Q12 18 50 16 Q88 18 88 58 Q50 66 12 58Z" fill="#ff9bbd" ${O}/>
    <circle cx="34" cy="36" r="6" fill="#fff"/><circle cx="62" cy="30" r="5" fill="#fff"/><circle cx="72" cy="46" r="4" fill="#fff"/><circle cx="24" cy="50" r="3.5" fill="#fff"/>
    ${eyes(71, 7)}${smile(76)}`,
  nube: `<path d="M24 80 a16 16 0 0 1 0 -32 a22 22 0 0 1 42 -8 a18 18 0 0 1 10 40Z" fill="#fff" ${O}/>${face(58, 11)}`,
  estrella: `<path d="${star(50, 54, 40, 19)}" fill="#ffe680" ${O}/>${face(55, 9)}`,
  raton: `<circle cx="25" cy="34" r="16" fill="#d9d2e6" ${O}/><circle cx="75" cy="34" r="16" fill="#d9d2e6" ${O}/>
    <circle cx="25" cy="34" r="9" fill="#ffc4d6"/><circle cx="75" cy="34" r="9" fill="#ffc4d6"/>
    <ellipse cx="50" cy="62" rx="28" ry="26" fill="#d9d2e6" ${O}/>${eyes(57, 12)}${blush(66, 13)}<circle cx="50" cy="67" r="3.5" fill="#ff8fb5"/>
    <path d="M20 66 h12 M20 72 h12 M68 66 h12 M68 72 h12" stroke="${P}" stroke-width="2" stroke-linecap="round"/>`,
  unicornio: `<path d="M44 32 L50 6 L56 32Z" fill="#fff3b0" ${O}/><path d="M28 42 L30 24 L42 34Z M72 42 L70 24 L58 34Z" fill="#fff" ${O}/>
    <circle cx="50" cy="60" r="28" fill="#fff" ${O}/>
    <circle cx="25" cy="50" r="8" fill="#c9b8f5" ${O}/><circle cx="23" cy="64" r="7" fill="#ffb3cb" ${O}/><circle cx="28" cy="77" r="6" fill="#9fdcbf" ${O}/>
    ${face(60, 11)}`,
};

export const AVATARS = [
  { id: 'gato', name: 'Gatito', bg: '#fff1e0' },
  { id: 'conejo', name: 'Conejito', bg: '#ffe0ec' },
  { id: 'oso', name: 'Osito', bg: '#fbead9' },
  { id: 'panda', name: 'Panda', bg: '#e6f8ef' },
  { id: 'rana', name: 'Ranita', bg: '#eefbe6' },
  { id: 'zorro', name: 'Zorrito', bg: '#fff0e4' },
  { id: 'pinguino', name: 'Pingüino', bg: '#e6ecff' },
  { id: 'pollito', name: 'Pollito', bg: '#fff9d6' },
  { id: 'koala', name: 'Koala', bg: '#eeeaf7' },
  { id: 'cerdito', name: 'Cerdito', bg: '#ffeef5' },
  { id: 'fantasma', name: 'Fantasmita', bg: '#ece3ff' },
  { id: 'hongo', name: 'Honguito', bg: '#fff3ea' },
  { id: 'nube', name: 'Nubecita', bg: '#e3f1ff' },
  { id: 'estrella', name: 'Estrellita', bg: '#f1ecff' },
  { id: 'raton', name: 'Ratoncito', bg: '#ffeaf2' },
  { id: 'unicornio', name: 'Unicornio', bg: '#fff6fb' },
];

export const avatarById = id => AVATARS.find(a => a.id === id);
export const avatarSVG = id => `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[id] || ART.gato}</svg>`;
