// Disegni SVG condivisi: barca vista dall'alto, luci, segnali diurni, bandiere.
import { trim, norm180 } from '../sailing.js';

const R = Math.PI / 180;
export const f1 = (v) => (Math.round(v * 10) / 10).toString();

// Barca vista dall'alto, prua verso l'alto prima della rotazione. hdg = prora (0 = nord, orario).
// windFrom = direzione di provenienza del vento (stesso riferimento). sails: 'auto' | 'none'
export function boatTop({ x = 0, y = 0, hdg = 0, windFrom = null, sails = 'auto', color = 'var(--surface)', stroke = 'var(--ink)', scale = 1, label = '', labelColor = 'var(--ink)', jibSide = null, main = 'auto', jib: showJib = true, extra = '', id = '' } = {}) {
  let sailSvg = '';
  if (sails !== 'none' && windFrom !== null) {
    const twa = norm180(windFrom - hdg);
    const t = trim(twa);
    const boom = (main === 'center' ? 0 : main === 'eased' ? t.lee * 80 : t.boom) * R;
    const jl = jibSide === 'back' ? -t.lee : typeof jibSide === 'number' ? jibSide : t.jibLee;
    const jib = (jibSide === 'back' ? 22 : t.jib) * R * jl;
    const bx = Math.sin(boom) * 17, by = -5 + Math.cos(boom) * 17;
    const flap = Math.abs(twa) < 45 && main === 'auto' && jibSide !== 'back';
    const lee = boom > 0 ? 1 : boom < 0 ? -1 : t.lee;
    const mx = bx / 2 + lee * 3.4 * Math.cos(boom), my = (-5 + by) / 2 - lee * 3.4 * Math.sin(boom);
    const mainPath = flap
      ? `<path d="M0,-5 Q2,3 -1,8 T0,12" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="2 2"/>`
      : `<path d="M0,-5 Q${f1(mx)},${f1(my)} ${f1(bx)},${f1(by)} Z" fill="color-mix(in srgb, var(--ink) 14%, transparent)" stroke="var(--ink)" stroke-width="1.6"/>`;
    const jx = Math.sin(jib) * 16, jy = -19 + Math.cos(jib) * 16;
    const jlee = jib > 0 ? 1 : -1;
    const jcx = jx / 2 + jlee * 3 * Math.cos(jib), jcy = (-19 + jy) / 2 - jlee * 3 * Math.sin(jib);
    const jibPath = flap
      ? `<path d="M0,-19 Q-2,-12 1,-6" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="2 2"/>`
      : `<path d="M0,-19 Q${f1(jcx)},${f1(jcy)} ${f1(jx)},${f1(jy)} Z" fill="color-mix(in srgb, var(--ink) 14%, transparent)" stroke="var(--ink)" stroke-width="1.4"/>`;
    sailSvg = `<line x1="0" y1="-5" x2="${f1(bx)}" y2="${f1(by)}" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/>${mainPath}${showJib ? jibPath : ''}`;
  }
  const hull = `<path d="M0,-21 C7,-13 8.5,5 6.5,18 L-6.5,18 C-8.5,5 -7,-13 0,-21 Z" fill="${color}" stroke="${stroke}" stroke-width="1.3"/>`;
  const mast = `<circle cx="0" cy="-5" r="1.6" fill="var(--ink)"/>`;
  const lab = label ? `<text x="0" y="5" text-anchor="middle" font-size="9" font-weight="700" fill="${labelColor}" transform="rotate(${-hdg})">${label}</text>` : '';
  return `<g ${id ? `id="${id}"` : ''} transform="translate(${f1(x)},${f1(y)}) rotate(${f1(hdg)}) scale(${scale})">${hull}${extra}${mast}${sailSvg}${lab}</g>`;
}

export function arrowDefs(id = 'arr', color = 'currentColor') {
  return `<marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="${color}"/></marker>`;
}

// freccia del vento: arriva da windFrom, disegnata vicino a (x,y)
export function windArrow(x, y, windFrom, len = 46, color = '#2f6fb8', id = 'wa') {
  const a = windFrom * R;
  const ux = Math.sin(a), uy = -Math.cos(a);
  const x0 = x + ux * len / 2, y0 = y + uy * len / 2, x1 = x - ux * len / 2, y1 = y - uy * len / 2;
  return `<defs>${arrowDefs(id, color)}</defs><line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${color}" stroke-width="4" marker-end="url(#${id})"/>`;
}

const LIGHT = { R: '#ff3b3b', G: '#22e06b', W: '#ffffff', Y: '#ffd23b' };

export function lightStack(lights, { w = 70, h = 120 } = {}) {
  const n = lights.length;
  const gap = Math.min(30, (h - 30) / Math.max(1, n));
  const y0 = h / 2 - ((n - 1) * gap) / 2;
  const id = 'g' + Math.random().toString(36).slice(2, 7);
  const dots = lights.map((c, i) => `<circle cx="${w / 2}" cy="${f1(y0 + i * gap)}" r="11" fill="${LIGHT[c]}" opacity=".35" filter="url(#${id})"/><circle cx="${w / 2}" cy="${f1(y0 + i * gap)}" r="5.5" fill="${LIGHT[c]}"/>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Luci: ${lights.map((c) => ({ R: 'rossa', G: 'verde', W: 'bianca', Y: 'gialla' }[c])).join(', ')}"><defs><filter id="${id}" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3"/></filter></defs><rect width="${w}" height="${h}" rx="4" fill="#0b1520"/><line x1="${w / 2}" y1="6" x2="${w / 2}" y2="${h - 6}" stroke="#1d2d3c" stroke-width="2"/>${dots}</svg>`;
}

function shapeSvg(kind, cx, cy, s) {
  const k = '#111';
  switch (kind) {
    case 'sfera': return `<circle cx="${cx}" cy="${cy}" r="${s * 0.45}" fill="${k}"/>`;
    case 'rombo': return `<path d="M${cx},${cy - s * 0.55} L${cx + s * 0.4},${cy} L${cx},${cy + s * 0.55} L${cx - s * 0.4},${cy} Z" fill="${k}"/>`;
    case 'cilindro': return `<rect x="${cx - s * 0.3}" y="${cy - s * 0.5}" width="${s * 0.6}" height="${s}" fill="${k}"/>`;
    case 'clessidra': return `<path d="M${cx - s * 0.4},${cy - s * 0.55} L${cx + s * 0.4},${cy - s * 0.55} L${cx},${cy} Z M${cx - s * 0.4},${cy + s * 0.55} L${cx + s * 0.4},${cy + s * 0.55} L${cx},${cy} Z" fill="${k}"/>`;
    case 'cono': return `<path d="M${cx},${cy - s * 0.5} L${cx + s * 0.42},${cy + s * 0.45} L${cx - s * 0.42},${cy + s * 0.45} Z" fill="${k}"/>`;
    case 'flagH': return `<g transform="translate(${cx - s * 0.6},${cy - s * 0.4})"><rect width="${s * 0.6}" height="${s * 0.8}" fill="#fff" stroke="#111" stroke-width=".8"/><rect x="${s * 0.6}" width="${s * 0.6}" height="${s * 0.8}" fill="#d22" stroke="#111" stroke-width=".8"/></g>`;
    default: return '';
  }
}

export function dayShapes(shapes, { w = 70, h = 120 } = {}) {
  const n = shapes.length;
  if (!n) return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Nessun segnale diurno"><rect width="${w}" height="${h}" rx="4" fill="#dfeaf0"/><text x="${w / 2}" y="${h / 2 + 4}" text-anchor="middle" font-size="10" fill="#4b5d69">nessuno</text></svg>`;
  const s = Math.min(30, (h - 20) / n);
  const y0 = h / 2 - ((n - 1) * s) / 2;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Segnali diurni: ${shapes.join(', ')}"><rect width="${w}" height="${h}" rx="4" fill="#dfeaf0"/><line x1="${w / 2}" y1="6" x2="${w / 2}" y2="${h - 6}" stroke="#8aa0ae" stroke-width="1.5"/>${shapes.map((k, i) => shapeSvg(k, w / 2, f1(y0 + i * s), s * 0.95)).join('')}</svg>`;
}

export function flagSvg(id) {
  const W = 90, H = 60;
  let body = '';
  switch (id) {
    case 'A': body = `<rect width="45" height="${H}" fill="#fff"/><path d="M45,0 H90 L68,30 L90,60 H45 Z" fill="#1d4fa3"/>`; break;
    case 'B': body = `<path d="M0,0 H90 L68,30 L90,60 H0 Z" fill="#d42a2a"/>`; break;
    case 'O': body = `<path d="M0,0 L0,60 L90,60 Z" fill="#ffd400"/><path d="M0,0 L90,0 L90,60 Z" fill="#d42a2a"/>`; break;
    case 'N': for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) body += `<rect x="${c * 22.5}" y="${r * 15}" width="22.5" height="15" fill="${(r + c) % 2 ? '#fff' : '#1d4fa3'}"/>`; break;
    case 'C': body = ['#1d4fa3', '#fff', '#d42a2a', '#fff', '#1d4fa3'].map((c, i) => `<rect y="${i * 12}" width="90" height="12" fill="${c}"/>`).join(''); break;
    case 'H': body = `<rect width="45" height="60" fill="#fff"/><rect x="45" width="45" height="60" fill="#d42a2a"/>`; break;
    case 'IT': body = `<rect width="30" height="60" fill="#0f8a46"/><rect x="30" width="30" height="60" fill="#fff"/><rect x="60" width="30" height="60" fill="#ce2b37"/>`; break;
    default: body = '';
  }
  const swallow = id === 'A' || id === 'B';
  const outline = swallow ? `<path d="M0,0 H90 L68,30 L90,60 H0 Z" fill="none" stroke="#9aa7b0" stroke-width="1"/>` : `<rect width="90" height="60" fill="none" stroke="#9aa7b0" stroke-width="1"/>`;
  return `<svg viewBox="-2 -2 ${W + 4} ${H + 4}" role="img" aria-label="Bandiera ${id}">${body}${outline}</svg>`;
}
