// Original SVG portraits: each pest is drawn from simple shapes in its
// own hue, Kancil the mouse-deer gardener carries the lantern. No images,
// no borrowed art — everything is generated markup.
import { resolveCard } from './cards.js';

export function kancilSvg(size = 150) {
  return `<svg viewBox="0 0 160 160" width="${size}" height="${size}" aria-label="Kancil">
    <ellipse cx="80" cy="142" rx="46" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M45 128 Q40 84 66 70 L96 70 Q120 84 116 128 Z" fill="#8a5a33"/>
    <path d="M52 128 Q56 92 80 88 Q104 92 108 128 Z" fill="#c98d54"/>
    <circle cx="80" cy="52" r="30" fill="#a9713f"/>
    <path d="M58 34 L46 6 L70 24 Z" fill="#8a5a33"/><path d="M102 34 L114 6 L90 24 Z" fill="#8a5a33"/>
    <path d="M60 32 L53 16 L68 26 Z" fill="#e8b07d"/><path d="M100 32 L107 16 L92 26 Z" fill="#e8b07d"/>
    <ellipse cx="80" cy="64" rx="14" ry="10" fill="#e8c39a"/>
    <circle cx="68" cy="48" r="4.5" fill="#241407"/><circle cx="92" cy="48" r="4.5" fill="#241407"/>
    <circle cx="69.5" cy="46.5" r="1.5" fill="#fff"/><circle cx="93.5" cy="46.5" r="1.5" fill="#fff"/>
    <ellipse cx="80" cy="60" rx="4" ry="3" fill="#5b3418"/>
    <path d="M52 78 Q80 92 108 78 L104 96 Q80 106 56 96 Z" fill="#2e7d4f"/>
    <line x1="116" y1="96" x2="132" y2="78" stroke="#5b3418" stroke-width="5" stroke-linecap="round"/>
    <rect x="122" y="52" width="22" height="28" rx="5" fill="#3a2a12"/>
    <rect x="126" y="57" width="14" height="18" rx="3" fill="#ffd76a"/>
    <circle cx="133" cy="66" r="16" fill="rgba(255,205,80,.28)"/>
  </svg>`;
}

const SHAPES = {
  swarm: (h) => [0,1,2,3,4,5].map((i) => {
    const x = 34 + (i % 3) * 42, y = 44 + Math.floor(i / 3) * 52;
    return `<ellipse cx="${x}" cy="${y}" rx="17" ry="13" fill="hsl(${h},55%,42%)"/>
      <ellipse cx="${x-14}" cy="${y-12}" rx="11" ry="6" fill="rgba(255,255,255,.55)" transform="rotate(-24 ${x-14} ${y-12})"/>
      <circle cx="${x+6}" cy="${y-3}" r="3" fill="#160f02"/>`;
  }).join(''),
  bat: (h) => `<path d="M80 62 L18 30 Q30 74 52 78 Q44 96 62 92 L80 104 L98 92 Q116 96 108 78 Q130 74 142 30 Z" fill="hsl(${h},45%,36%)"/>
    <circle cx="80" cy="70" r="24" fill="hsl(${h},50%,46%)"/>
    <path d="M64 52 L58 32 L76 44 Z M96 52 L102 32 L84 44 Z" fill="hsl(${h},45%,36%)"/>
    <circle cx="71" cy="66" r="4" fill="#ffd76a"/><circle cx="89" cy="66" r="4" fill="#ffd76a"/>
    <path d="M72 80 L76 90 L80 80 L84 90 L88 80" fill="#fff"/>`,
  beetle: (h) => `<ellipse cx="80" cy="92" rx="46" ry="42" fill="hsl(${h},60%,34%)"/>
    <path d="M80 52 L80 132" stroke="hsl(${h},60%,22%)" stroke-width="5"/>
    <circle cx="80" cy="48" r="20" fill="hsl(${h},55%,28%)"/>
    <path d="M80 34 Q80 6 104 4 Q92 22 88 38 Z" fill="hsl(${h},70%,55%)"/>
    <circle cx="72" cy="46" r="4" fill="#ffd76a"/><circle cx="88" cy="46" r="4" fill="#ffd76a"/>
    ${[0,1,2].map((i)=>`<path d="M38 ${78+i*20} L14 ${88+i*20} M122 ${78+i*20} L146 ${88+i*20}" stroke="hsl(${h},55%,26%)" stroke-width="7" stroke-linecap="round"/>`).join('')}`,
  toad: (h) => `<ellipse cx="80" cy="102" rx="54" ry="38" fill="hsl(${h},45%,38%)"/>
    <circle cx="56" cy="62" r="15" fill="hsl(${h},45%,44%)"/><circle cx="104" cy="62" r="15" fill="hsl(${h},45%,44%)"/>
    <circle cx="56" cy="60" r="6" fill="#160f02"/><circle cx="104" cy="60" r="6" fill="#160f02"/>
    <path d="M48 104 Q80 124 112 104" stroke="hsl(${h},50%,24%)" stroke-width="5" fill="none"/>
    <circle cx="44" cy="90" r="6" fill="hsl(${h},55%,30%)"/><circle cx="118" cy="86" r="7" fill="hsl(${h},55%,30%)"/><circle cx="92" cy="122" r="5" fill="hsl(${h},55%,30%)"/>`,
  spider: (h) => `${[0,1,2,3].map((i)=>`<path d="M52 ${66+i*16} Q16 ${52+i*22} 10 ${96+i*14} M108 ${66+i*16} Q144 ${52+i*22} 150 ${96+i*14}" stroke="hsl(${h},45%,30%)" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}
    <ellipse cx="80" cy="96" rx="36" ry="40" fill="hsl(${h},50%,38%)"/>
    <circle cx="80" cy="58" r="20" fill="hsl(${h},50%,32%)"/>
    <circle cx="72" cy="54" r="4" fill="#ff5a5a"/><circle cx="88" cy="54" r="4" fill="#ff5a5a"/><circle cx="80" cy="64" r="3" fill="#ff5a5a"/>
    <path d="M68 70 L72 82 L77 70 M83 70 L88 82 L92 70" fill="#fff"/>`,
  fungus: (h) => `<path d="M22 74 Q80 8 138 74 Q80 92 22 74 Z" fill="hsl(${h},65%,46%)"/>
    <circle cx="56" cy="52" r="9" fill="rgba(255,255,255,.75)"/><circle cx="102" cy="44" r="7" fill="rgba(255,255,255,.75)"/><circle cx="82" cy="64" r="6" fill="rgba(255,255,255,.6)"/>
    <path d="M58 84 L54 132 Q80 142 106 132 L102 84 Z" fill="#e8dcc0"/>
    <circle cx="70" cy="104" r="4.5" fill="#241407"/><circle cx="90" cy="104" r="4.5" fill="#241407"/>
    <path d="M68 122 Q80 114 92 122" stroke="#8a6a3a" stroke-width="4" fill="none"/>`,
  boar: (h) => `<ellipse cx="80" cy="96" rx="54" ry="42" fill="hsl(${h},35%,34%)"/>
    <circle cx="80" cy="70" r="34" fill="hsl(${h},38%,40%)"/>
    <path d="M50 46 L38 22 L62 36 Z M110 46 L122 22 L98 36 Z" fill="hsl(${h},35%,28%)"/>
    <ellipse cx="80" cy="86" rx="17" ry="13" fill="hsl(${h},45%,58%)"/>
    <circle cx="74" cy="86" r="3.5" fill="#3a1414"/><circle cx="86" cy="86" r="3.5" fill="#3a1414"/>
    <path d="M58 92 Q50 74 62 66 Q60 84 66 94 Z M102 92 Q110 74 98 66 Q100 84 94 94 Z" fill="#f4ead2"/>
    <circle cx="64" cy="62" r="4.5" fill="#ffcf4d"/><circle cx="96" cy="62" r="4.5" fill="#ffcf4d"/>
    ${[0,1,2,3].map((i)=>`<path d="M${44+i*24} 62 L${38+i*24} 34 L${56+i*24} 56 Z" fill="hsl(120,40%,30%)"/>`).join('')}`,
  heron: (h) => `<ellipse cx="76" cy="104" rx="40" ry="32" fill="hsl(${h},55%,52%)"/>
    <path d="M96 92 Q116 60 104 34" stroke="hsl(${h},55%,58%)" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="104" cy="30" r="15" fill="hsl(${h},55%,62%)"/>
    <path d="M116 28 L152 38 L116 42 Z" fill="#f2b13c"/>
    <circle cx="106" cy="27" r="3.5" fill="#10222e"/>
    <path d="M44 96 Q76 76 104 98 Q72 122 44 96 Z" fill="hsl(${h},60%,42%)"/>
    <path d="M70 134 L68 154 M88 134 L90 154" stroke="#f2b13c" stroke-width="5" stroke-linecap="round"/>`,
  king: (h) => `<ellipse cx="80" cy="100" rx="58" ry="44" fill="hsl(${h},30%,26%)"/>
    <circle cx="80" cy="68" r="38" fill="hsl(${h},32%,32%)"/>
    <path d="M48 42 L34 12 L64 32 Z M112 42 L126 12 L96 32 Z" fill="hsl(${h},30%,20%)"/>
    <ellipse cx="80" cy="88" rx="19" ry="14" fill="hsl(${h},40%,48%)"/>
    <circle cx="73" cy="88" r="4" fill="#200808"/><circle cx="87" cy="88" r="4" fill="#200808"/>
    <path d="M54 94 Q44 70 58 60 Q56 82 64 96 Z M106 94 Q116 70 102 60 Q104 82 96 96 Z" fill="#f4ead2"/>
    <circle cx="62" cy="60" r="5" fill="#ff3b30"/><circle cx="98" cy="60" r="5" fill="#ff3b30"/>
    <path d="M58 30 L66 10 L78 26 L88 8 L98 26 L106 12 L104 34 L60 34 Z" fill="#f2b13c"/>
    ${[0,1,2,3,4].map((i)=>`<circle cx="${36+i*22}" cy="${104+(i%2)*16}" r="7" fill="hsl(90,45%,26%)"/>`).join('')}`,
};

export function enemySvg(enemy, size = 150) {
  const draw = SHAPES[enemy.shape] || SHAPES.aphid;
  return `<svg viewBox="0 0 160 160" width="${size}" height="${size}" aria-label="${enemy.name}">
    <ellipse cx="80" cy="146" rx="48" ry="9" fill="rgba(0,0,0,.35)"/>${draw(enemy.hue)}</svg>`;
}

const RARITY_CLASS = { starter:'rar-starter', common:'rar-common', uncommon:'rar-uncommon', rare:'rar-rare' };

// One readable card face: cost gem, name, art icon, type, rules text.
export function cardHtml(entry, opts = {}) {
  const card = resolveCard(entry);
  const cost = opts.cost !== undefined ? opts.cost : card.cost;
  const cls = ['card', RARITY_CLASS[card.rarity], `type-${card.type}`,
    opts.disabled ? 'disabled' : '', opts.selected ? 'selected' : ''].join(' ');
  const data = opts.data ? ` data-action="${opts.data}"` : '';
  const idx = opts.idx !== undefined ? ` data-idx="${opts.idx}"` : '';
  return `<button class="${cls}"${data}${idx} title="${card.name} — ${card.text}">
    <span class="cost">${cost}</span>
    <span class="card-name">${card.name}</span>
    <span class="card-art">${card.icon}</span>
    <span class="card-type">${card.type.toUpperCase()} · ${card.rarity}</span>
    <span class="card-text">${card.text}</span>
    ${opts.price ? `<span class="card-price">🪙 ${opts.price}</span>` : ''}
  </button>`;
}
