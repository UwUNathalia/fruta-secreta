// 100 frutas kawaii. Cada una tiene forma (shape) y color; se dibujan en SVG.
// Formas: round, pear, oval, long, grapes, cherry, berry, pine
const L = [
  // Las primeras 20 son las frutas más conocidas y cada una tiene su propio dibujo.
  ['fresa', 'Fresa', 'berry', '#ff8fa8'], ['platano', 'Plátano', 'long', '#ffe680'],
  ['uva', 'Uva', 'grapes', '#c6a6f2'], ['pina', 'Piña', 'pine', '#ffe08a'],
  ['sandia', 'Sandía', 'slice', '#ff8fa3'], ['manzana', 'Manzana', 'apple', '#ff8f9e'],
  ['naranja', 'Naranja', 'orange', '#ffb064'], ['cereza', 'Cereza', 'cherry', '#ff8a9a'],
  ['pera', 'Pera', 'pear', '#cfe88a'], ['kiwi', 'Kiwi', 'kiwi', '#b8dc7a'],
  ['limon', 'Limón', 'lemon', '#fff08a'], ['mango', 'Mango', 'mango', '#ffd27a'],
  ['durazno', 'Durazno', 'peach', '#ffc2a3'], ['coco', 'Coco', 'coconut', '#c9a27e'],
  ['aguacate', 'Aguacate', 'avocado', '#cdeaa0'], ['pitahaya', 'Pitahaya', 'dragon', '#ff9fd0'],
  ['arandano', 'Arándano', 'blueberry', '#8fa8f0'], ['melon', 'Melón', 'melon', '#f9d6a0'],
  ['papaya', 'Papaya', 'papaya', '#ffb27a'], ['frambuesa', 'Frambuesa', 'rasp', '#ff9fc0'],
  ['manzanav', 'Manzana verde', 'apple', '#a8e6a1'], ['mandarina', 'Mandarina', 'orange', '#ffa86b'],
  ['lima', 'Lima', 'lemon', '#b9ec8f'], ['toronja', 'Toronja', 'orange', '#ffaaa0'],
  ['uvaverde', 'Uva verde', 'grapes', '#c8eea0'], ['mora', 'Mora', 'rasp', '#a78fd6'],
  ['guinda', 'Guinda', 'cherry', '#e88aa8'], ['nectarina', 'Nectarina', 'peach', '#ffab9a'],
  ['ciruela', 'Ciruela', 'peach', '#c9a0e8'], ['chabacano', 'Chabacano', 'peach', '#ffcf94'],
  ['guayaba', 'Guayaba', 'pear', '#d6ef9e'], ['maracuya', 'Maracuyá', 'kiwi', '#d7b0e8'],
  ['granadilla', 'Granadilla', 'round', '#ffd59a'], ['granada', 'Granada', 'pomegranate', '#ff9a9a'],
  ['higo', 'Higo', 'pear', '#c7a1d9'], ['tuna', 'Tuna', 'oval', '#f5a8c8'],
  ['chirimoya', 'Chirimoya', 'round', '#bfe3a8'], ['guanabana', 'Guanábana', 'oval', '#addfa0'],
  ['mamey', 'Mamey', 'oval', '#ffb49a'], ['zapote', 'Zapote', 'round', '#d8c0a0'],
  ['lichi', 'Lichi', 'round', '#ffb3bf'], ['rambutan', 'Rambután', 'round', '#ff9fae'],
  ['mangostan', 'Mangostán', 'round', '#c39ad8'], ['carambola', 'Carambola', 'oval', '#fff19a'],
  ['tamarindo', 'Tamarindo', 'long', '#dcc09e'], ['nispero', 'Níspero', 'round', '#ffd08f'],
  ['membrillo', 'Membrillo', 'pear', '#fbe68e'], ['caqui', 'Caqui', 'round', '#ffb07a'],
  ['kumquat', 'Kumquat', 'oval', '#ffbd73'], ['feijoa', 'Feijoa', 'oval', '#b8dea0'],
  ['tomate', 'Tomate', 'round', '#ff9a8f'], ['aceituna', 'Aceituna', 'oval', '#cbd89a'],
  ['datil', 'Dátil', 'oval', '#e0b894'], ['grosella', 'Grosella', 'grapes', '#ffa3b0'],
  ['zarzamora', 'Zarzamora', 'rasp', '#9d93d9'], ['pomelo', 'Pomelo', 'orange', '#f6f09a'],
  ['bergamota', 'Bergamota', 'round', '#e3f29a'], ['cidra', 'Cidra', 'oval', '#f4ea9c'],
  ['melocoton', 'Melocotón', 'peach', '#ffc8b0'], ['albaricoque', 'Albaricoque', 'peach', '#ffc590'],
  ['lulo', 'Lulo', 'round', '#ffc27a'], ['uchuva', 'Uchuva', 'round', '#ffe07a'],
  ['pitayaam', 'Pitaya amarilla', 'dragon', '#fff08f'], ['borojo', 'Borojó', 'round', '#cfb39a'],
  ['corozo', 'Corozo', 'cherry', '#e898a8'], ['camucamu', 'Camu camu', 'round', '#f2a0b8'],
  ['copoazu', 'Copoazú', 'oval', '#d8bd9c'], ['acai', 'Açaí', 'grapes', '#b39ad6'],
  ['jabuticaba', 'Jabuticaba', 'grapes', '#a99bd0'], ['pepino', 'Pepino dulce', 'oval', '#f0eca0'],
  ['nance', 'Nance', 'round', '#fbe17f'], ['jocote', 'Jocote', 'oval', '#ffb29a'],
  ['ciruelaam', 'Ciruela amarilla', 'round', '#fbe492'], ['maranon', 'Marañón', 'pear', '#ffb08f'],
  ['babaco', 'Babaco', 'long', '#f1e795'], ['tumbo', 'Tumbo', 'long', '#ffd99a'],
  ['naranjilla', 'Naranjilla', 'orange', '#ffc98a'], ['guaba', 'Guaba', 'long', '#bfe2a3'],
  ['araza', 'Arazá', 'round', '#f4e98f'], ['peraasia', 'Pera asiática', 'round', '#efe1a6'],
  ['durian', 'Durián', 'oval', '#e2df98'], ['yaca', 'Yaca', 'oval', '#d6e391'],
  ['longan', 'Longan', 'round', '#e4cfa8'], ['salak', 'Salak', 'pear', '#d1ab94'],
  ['kiwano', 'Kiwano', 'oval', '#ffc58a'], ['clementina', 'Clementina', 'orange', '#ffb48a'],
  ['yuzu', 'Yuzu', 'round', '#fff2a0'], ['cerezanegra', 'Cereza negra', 'cherry', '#c993c4'],
  ['fresasil', 'Fresa silvestre', 'berry', '#ffa0b6'], ['sandiaam', 'Sandía amarilla', 'slice', '#fbeb95'],
  ['melonchino', 'Melón chino', 'melon', '#f5d6a0'], ['platanomacho', 'Plátano macho', 'long', '#d9e39a'],
  ['bananaroja', 'Banana roja', 'long', '#f2a7a0'], ['dominico', 'Plátano dominico', 'long', '#fff39a'],
  ['uvaroja', 'Uva roja', 'grapes', '#f0a0c0'], ['endrina', 'Endrina', 'round', '#a9a6e6'],
  ['grosellanegra', 'Grosella negra', 'grapes', '#9f9ec9'], ['perarroja', 'Pera roja', 'pear', '#ffa7a0'],
  ['tejocote', 'Tejocote', 'round', '#ffc07f'], ['guayabarosa', 'Guayaba rosa', 'round', '#ffb6c8'],
];

export const FRUITS = L.map(([id, name, shape, color]) => ({ id, name, shape, color }));
export const MAX_PEOPLE = FRUITS.length;
const byId = new Map(FRUITS.map(f => [f.id, f]));
export const fruitById = id => byId.get(id);

const INK = '#5b3a5e', LEAF = '#9be0b0', BLUSH = '#ff8fb1';
const face = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
<ellipse cx="-17" cy="6" rx="6" ry="3.6" fill="${BLUSH}" opacity=".7"/><ellipse cx="17" cy="6" rx="6" ry="3.6" fill="${BLUSH}" opacity=".7"/>
<circle cx="-10" cy="0" r="3.6" fill="${INK}"/><circle cx="10" cy="0" r="3.6" fill="${INK}"/>
<circle cx="-8.8" cy="-1.3" r="1.2" fill="#fff"/><circle cx="11.2" cy="-1.3" r="1.2" fill="#fff"/>
<path d="M-5 5 q2.5 3.5 5 0 q2.5 3.5 5 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>`;
const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
const leaf = (x, y, r = 0) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0 C6 -12 20 -12 24 -6 C16 2 6 3 0 0Z" fill="${LEAF}" ${S}/>`;
const stem = (x, y) => `<path d="M${x} ${y} q2 -9 6 -12" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
const shine = (x, y, rx = 7, ry = 4.5, r = -30) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity=".65"/>`;

const SHAPES = {
  round: c => `${stem(50, 24)}${leaf(54, 20, -10)}<circle cx="50" cy="58" r="33" fill="${c}" ${S}/>${shine(36, 42)}${face(50, 60)}`,
  pear: c => `${stem(50, 16)}${leaf(54, 13, -10)}<path d="M50 16 C40 16 38 32 35 40 C20 52 20 88 50 88 C80 88 80 52 65 40 C62 32 60 16 50 16Z" fill="${c}" ${S}/>${shine(38, 52, 6, 4)}${face(50, 66)}`,
  oval: c => `${stem(50, 30)}${leaf(54, 27, -10)}<ellipse cx="50" cy="58" rx="38" ry="27" fill="${c}" ${S}/>${shine(32, 46)}${face(50, 60)}`,
  long: c => `<path d="M12 32 C6 86 78 100 94 52 C96 42 82 38 78 48 C68 64 40 60 34 32 C32 20 13 20 12 32Z" fill="${c}" ${S}/><path d="M22 24 l-3 -10" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${shine(26, 52, 4, 6, 20)}${face(52, 70, .8)}`,
  grapes: c => `${leaf(50, 18, -20)}${[[36, 34], [64, 34], [50, 34], [30, 52], [50, 52], [70, 52], [40, 70], [60, 70], [50, 85]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}" ${S}/>`).join('')}${shine(26, 46, 4, 3)}${face(50, 54, .8)}`,
  cherry: c => `<path d="M32 62 C34 40 46 24 58 14 M68 62 C66 42 62 26 58 14" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>${leaf(58, 14, -15)}<circle cx="32" cy="68" r="19" fill="${c}" ${S}/><circle cx="68" cy="68" r="19" fill="${c}" ${S}/>${shine(24, 60, 4, 3)}${shine(60, 60, 4, 3)}${face(32, 70, .55)}${face(68, 70, .55)}`,
  berry: c => `<path d="M50 90 C26 78 14 56 18 42 C22 30 40 28 50 34 C60 28 78 30 82 42 C86 56 74 78 50 90Z" fill="${c}" ${S}/>${[[34, 46], [66, 46], [42, 76], [58, 76], [28, 58], [72, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.6" fill="#fff6a8"/>`).join('')}<path d="M30 32 L38 22 L44 30 L50 18 L56 30 L62 22 L70 32 C60 38 40 38 30 32Z" fill="${LEAF}" ${S}/>${face(50, 58)}`,
  apple: c => `${stem(50, 30)}${leaf(54, 24, -10)}<path d="M50 32 C40 22 14 22 14 52 C14 80 36 92 50 85 C64 92 86 80 86 52 C86 22 60 22 50 32Z" fill="${c}" ${S}/>${shine(32, 46)}${face(50, 60)}`,
  orange: c => `${leaf(48, 22, -30)}${leaf(52, 22, 200)}<circle cx="50" cy="58" r="33" fill="${c}" ${S}/>${[[30, 44], [70, 46], [26, 66], [74, 70], [40, 82], [62, 84], [58, 36], [40, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="${INK}" opacity=".25"/>`).join('')}<circle cx="50" cy="26" r="2.4" fill="${INK}" opacity=".5"/>${shine(36, 42)}${face(50, 60)}`,
  slice: c => `<path d="M6 34 A44 44 0 0 0 94 34Z" fill="#8fdc9a" ${S}/><path d="M14 34 A36 36 0 0 0 86 34Z" fill="#fff" opacity=".7"/><path d="M18 34 A32 32 0 0 0 82 34Z" fill="${c}"/><path d="M6 34 H94" ${S}/>${[[28, 46], [72, 46], [38, 62], [62, 62], [50, 70]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3.2" fill="${INK}"/>`).join('')}${face(50, 44, .9)}`,
  kiwi: c => `<circle cx="50" cy="54" r="36" fill="#c9a07a" ${S}/><circle cx="50" cy="54" r="29" fill="${c}"/><circle cx="50" cy="54" r="12" fill="#f6fbe0"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<ellipse cx="${(50 + 17 * Math.cos(a)).toFixed(1)}" cy="${(54 + 17 * Math.sin(a)).toFixed(1)}" rx="1.4" ry="2.4" transform="rotate(${i * 30 + 90} ${(50 + 17 * Math.cos(a)).toFixed(1)} ${(54 + 17 * Math.sin(a)).toFixed(1)})" fill="${INK}"/>`; }).join('')}${face(50, 54, .6)}`,
  lemon: c => `${leaf(54, 26, -20)}<path d="M6 58 C12 54 14 40 30 32 C44 26 58 26 72 32 C86 40 88 54 94 58 C88 62 86 76 72 84 C58 90 44 90 30 84 C14 76 12 62 6 58Z" fill="${c}" ${S}/>${shine(30, 46)}${face(50, 60)}`,
  mango: c => `${stem(56, 20)}${leaf(60, 16, -10)}<path d="M54 20 C80 18 92 46 84 68 C76 90 40 94 22 78 C8 64 18 48 32 40 C42 34 40 22 54 20Z" fill="${c}" ${S}/><ellipse cx="72" cy="46" rx="12" ry="10" fill="#ff9f7a" opacity=".55"/>${shine(32, 56, 5, 4)}${face(52, 64)}`,
  peach: c => `${stem(50, 26)}${leaf(54, 22, -10)}<circle cx="50" cy="58" r="33" fill="${c}" ${S}/><path d="M50 26 C38 40 38 70 46 90" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width="2.5"/><circle cx="66" cy="50" r="12" fill="#ff9fae" opacity=".35"/>${shine(34, 44)}${face(56, 62)}`,
  coconut: c => `<circle cx="50" cy="56" r="34" fill="${c}" ${S}/>${[[30, 34, 26, 40], [42, 26, 40, 33], [58, 26, 60, 33], [70, 34, 74, 40], [20, 56, 26, 56], [80, 56, 74, 56]].map(([a, b, x, y]) => `<path d="M${a} ${b} L${x} ${y}" stroke="${INK}" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>`).join('')}<circle cx="44" cy="38" r="3" fill="${INK}" opacity=".6"/><circle cx="56" cy="38" r="3" fill="${INK}" opacity=".6"/><circle cx="50" cy="46" r="3" fill="${INK}" opacity=".6"/>${face(50, 64)}`,
  avocado: c => `<path d="M50 10 C38 10 36 30 30 40 C16 56 18 90 50 90 C82 90 84 56 70 40 C64 30 62 10 50 10Z" fill="#7cc48a" ${S}/><path d="M50 18 C42 18 41 34 36 42 C25 56 27 83 50 83 C73 83 75 56 64 42 C59 34 58 18 50 18Z" fill="${c}"/><circle cx="50" cy="62" r="15" fill="#c9926a" ${S}/>${face(50, 62, .55)}${shine(40, 34, 4, 3)}`,
  dragon: c => `<path d="M50 6 C46 16 46 20 50 24 C54 20 54 16 50 6Z" fill="${LEAF}" ${S}/>${[[16, 48, -40], [84, 48, 40], [18, 72, -70], [82, 72, 70], [30, 26, -20], [70, 26, 20]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0 C-4 -8 -2 -14 0 -18 C2 -14 4 -8 0 0Z" fill="${LEAF}" ${S}/>`).join('')}<ellipse cx="50" cy="58" rx="32" ry="34" fill="${c}" ${S}/>${[[34, 40], [66, 40], [28, 66], [72, 66], [50, 86]].map(([x, y]) => `<path d="M${x - 5} ${y + 3} Q${x} ${y - 6} ${x + 5} ${y + 3}" fill="${LEAF}" stroke="${INK}" stroke-width="2"/>`).join('')}${face(50, 58)}`,
  blueberry: c => `<circle cx="50" cy="56" r="34" fill="${c}" ${S}/><path d="M42 26 L50 32 L58 26 L56 34 L44 34Z" fill="#6c7fc9" ${S}/>${shine(34, 44)}${face(50, 62)}`,
  melon: c => `<circle cx="50" cy="56" r="35" fill="${c}" ${S}/><g stroke="#c9a46a" stroke-width="1.8" opacity=".8" fill="none"><path d="M24 34 L76 86 M18 52 L58 92 M36 24 L82 70 M54 22 L86 54 M76 34 L24 86 M82 52 L42 92 M64 24 L18 70 M46 22 L14 54"/></g><circle cx="50" cy="56" r="35" fill="none" ${S}/>${stem(50, 22)}${face(50, 58)}`,
  papaya: c => `<path d="M50 6 C76 6 90 34 88 58 C86 82 70 94 50 94 C30 94 14 82 12 58 C10 34 24 6 50 6Z" fill="#a8dc8f" ${S}/><path d="M50 14 C70 14 81 36 80 58 C79 78 66 87 50 87 C34 87 21 78 20 58 C19 36 30 14 50 14Z" fill="${c}"/><path d="M50 46 C60 46 64 58 62 70 C60 80 40 80 38 70 C36 58 40 46 50 46Z" fill="#ffe7c2"/>${[[46, 56], [54, 56], [44, 64], [52, 64], [58, 64], [48, 72], [55, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${INK}"/>`).join('')}${face(50, 34, .8)}`,
  rasp: c => `<path d="M34 22 L42 14 L50 20 L58 14 L66 22 C58 28 42 28 34 22Z" fill="${LEAF}" ${S}/>${[[38, 32], [50, 30], [62, 32], [30, 46], [44, 44], [56, 44], [70, 46], [32, 60], [46, 58], [60, 58], [70, 62], [40, 72], [54, 72], [48, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${c}" ${S}/>`).join('')}${face(50, 56, .8)}`,
  pomegranate: c => `<path d="M40 28 L42 14 L47 22 L50 12 L53 22 L58 14 L60 28Z" fill="${c}" ${S}/><circle cx="50" cy="58" r="33" fill="${c}" ${S}/>${shine(34, 44)}${face(50, 60)}`,
  pine: c => `<path d="M50 30 L40 8 L50 18 L56 4 L58 20 L68 10 L60 32Z" fill="${LEAF}" ${S}/><ellipse cx="50" cy="62" rx="28" ry="30" fill="${c}" ${S}/><path d="M30 50 L58 88 M42 36 L72 74 M70 50 L42 88 M58 36 L28 74" stroke="${INK}" stroke-opacity=".18" stroke-width="2.5"/>${face(50, 64)}`,
};

export function fruitSVG(id) {
  const f = fruitById(id);
  if (!f) return '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${SHAPES[f.shape](f.color)}</svg>`;
}
