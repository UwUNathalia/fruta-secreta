// 100 frutas kawaii. Cada una tiene forma (shape) y color; se dibujan en SVG.
// Formas: round, pear, oval, long, grapes, cherry, berry, pine
const L = [
  ['manzana', 'Manzana', 'round', '#ff8f9e'], ['manzanav', 'Manzana verde', 'round', '#a8e6a1'],
  ['pera', 'Pera', 'pear', '#cfe88a'], ['naranja', 'Naranja', 'round', '#ffb878'],
  ['mandarina', 'Mandarina', 'round', '#ffa86b'], ['limon', 'Limón', 'oval', '#fff08a'],
  ['lima', 'Lima', 'round', '#b9ec8f'], ['toronja', 'Toronja', 'round', '#ffaaa0'],
  ['platano', 'Plátano', 'long', '#ffe680'], ['sandia', 'Sandía', 'round', '#8fdc9a'],
  ['melon', 'Melón', 'round', '#d8f0a0'], ['uva', 'Uva', 'grapes', '#c6a6f2'],
  ['uvaverde', 'Uva verde', 'grapes', '#c8eea0'], ['fresa', 'Fresa', 'berry', '#ff8fa8'],
  ['frambuesa', 'Frambuesa', 'grapes', '#ff9fc0'], ['mora', 'Mora', 'grapes', '#a78fd6'],
  ['arandano', 'Arándano', 'round', '#9fb6f5'], ['cereza', 'Cereza', 'cherry', '#ff8a9a'],
  ['guinda', 'Guinda', 'cherry', '#e88aa8'], ['durazno', 'Durazno', 'round', '#ffc2a3'],
  ['nectarina', 'Nectarina', 'round', '#ffab9a'], ['ciruela', 'Ciruela', 'round', '#c9a0e8'],
  ['chabacano', 'Chabacano', 'round', '#ffcf94'], ['mango', 'Mango', 'oval', '#ffd27a'],
  ['pina', 'Piña', 'pine', '#ffe08a'], ['coco', 'Coco', 'round', '#d9b99b'],
  ['kiwi', 'Kiwi', 'round', '#c4dc8c'], ['papaya', 'Papaya', 'oval', '#ffbf8a'],
  ['guayaba', 'Guayaba', 'round', '#d6ef9e'], ['maracuya', 'Maracuyá', 'round', '#d7b0e8'],
  ['granadilla', 'Granadilla', 'round', '#ffd59a'], ['pitahaya', 'Pitahaya', 'oval', '#ff9fd0'],
  ['granada', 'Granada', 'round', '#ff9a9a'], ['higo', 'Higo', 'pear', '#c7a1d9'],
  ['tuna', 'Tuna', 'oval', '#f5a8c8'], ['chirimoya', 'Chirimoya', 'round', '#bfe3a8'],
  ['guanabana', 'Guanábana', 'oval', '#addfa0'], ['mamey', 'Mamey', 'oval', '#ffb49a'],
  ['zapote', 'Zapote', 'round', '#d8c0a0'], ['lichi', 'Lichi', 'round', '#ffb3bf'],
  ['rambutan', 'Rambután', 'round', '#ff9fae'], ['mangostan', 'Mangostán', 'round', '#c39ad8'],
  ['carambola', 'Carambola', 'oval', '#fff19a'], ['tamarindo', 'Tamarindo', 'long', '#dcc09e'],
  ['nispero', 'Níspero', 'round', '#ffd08f'], ['membrillo', 'Membrillo', 'pear', '#fbe68e'],
  ['caqui', 'Caqui', 'round', '#ffb07a'], ['kumquat', 'Kumquat', 'oval', '#ffbd73'],
  ['feijoa', 'Feijoa', 'oval', '#b8dea0'], ['aguacate', 'Aguacate', 'pear', '#b5dc95'],
  ['tomate', 'Tomate', 'round', '#ff9a8f'], ['aceituna', 'Aceituna', 'oval', '#cbd89a'],
  ['datil', 'Dátil', 'oval', '#e0b894'], ['grosella', 'Grosella', 'grapes', '#ffa3b0'],
  ['zarzamora', 'Zarzamora', 'grapes', '#9d93d9'], ['pomelo', 'Pomelo', 'round', '#f6f09a'],
  ['bergamota', 'Bergamota', 'round', '#e3f29a'], ['cidra', 'Cidra', 'oval', '#f4ea9c'],
  ['melocoton', 'Melocotón', 'round', '#ffc8b0'], ['albaricoque', 'Albaricoque', 'round', '#ffc590'],
  ['lulo', 'Lulo', 'round', '#ffc27a'], ['uchuva', 'Uchuva', 'round', '#ffe07a'],
  ['pitayaam', 'Pitaya amarilla', 'oval', '#fff08f'], ['borojo', 'Borojó', 'round', '#cfb39a'],
  ['corozo', 'Corozo', 'cherry', '#e898a8'], ['camucamu', 'Camu camu', 'round', '#f2a0b8'],
  ['copoazu', 'Copoazú', 'oval', '#d8bd9c'], ['acai', 'Açaí', 'grapes', '#b39ad6'],
  ['jabuticaba', 'Jabuticaba', 'grapes', '#a99bd0'], ['pepino', 'Pepino dulce', 'oval', '#f0eca0'],
  ['nance', 'Nance', 'round', '#fbe17f'], ['jocote', 'Jocote', 'oval', '#ffb29a'],
  ['ciruelaam', 'Ciruela amarilla', 'round', '#fbe492'], ['maranon', 'Marañón', 'pear', '#ffb08f'],
  ['babaco', 'Babaco', 'long', '#f1e795'], ['tumbo', 'Tumbo', 'long', '#ffd99a'],
  ['naranjilla', 'Naranjilla', 'round', '#ffc98a'], ['guaba', 'Guaba', 'long', '#bfe2a3'],
  ['araza', 'Arazá', 'round', '#f4e98f'], ['peraasia', 'Pera asiática', 'round', '#efe1a6'],
  ['durian', 'Durián', 'oval', '#e2df98'], ['yaca', 'Yaca', 'oval', '#d6e391'],
  ['longan', 'Longan', 'round', '#e4cfa8'], ['salak', 'Salak', 'pear', '#d1ab94'],
  ['kiwano', 'Kiwano', 'oval', '#ffc58a'], ['clementina', 'Clementina', 'round', '#ffb48a'],
  ['yuzu', 'Yuzu', 'round', '#fff2a0'], ['cerezanegra', 'Cereza negra', 'cherry', '#c993c4'],
  ['fresasil', 'Fresa silvestre', 'berry', '#ffa0b6'], ['sandiaam', 'Sandía amarilla', 'round', '#fbeb95'],
  ['melonchino', 'Melón chino', 'round', '#f5d6a0'], ['platanomacho', 'Plátano macho', 'long', '#d9e39a'],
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
  pine: c => `<path d="M50 30 L40 8 L50 18 L56 4 L58 20 L68 10 L60 32Z" fill="${LEAF}" ${S}/><ellipse cx="50" cy="62" rx="28" ry="30" fill="${c}" ${S}/><path d="M30 50 L58 88 M42 36 L72 74 M70 50 L42 88 M58 36 L28 74" stroke="${INK}" stroke-opacity=".18" stroke-width="2.5"/>${face(50, 64)}`,
};

export function fruitSVG(id) {
  const f = fruitById(id);
  if (!f) return '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${SHAPES[f.shape](f.color)}</svg>`;
}
