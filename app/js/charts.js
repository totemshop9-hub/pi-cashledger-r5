// Tiny SVG charts with zero dependencies: category spending bars and goal rings.
export function categoryBars(cats, spent) {
  const max = Math.max(1, ...cats.map((c) => spent[c.id] ?? 0));
  return `<svg class="catchart" viewBox="0 0 220 140" role="img" aria-label="Pengeluaran per kategori">
    ${cats.map((c) => {
      const s = spent[c.id] ?? 0;
      const h = Math.round((s / max) * 90);
      return `<g transform="translate(${cats.indexOf(c) * 36 + 14}, 120)">
        <rect x="0" y="${120 - h}" width="22" height="${h}" fill="#7c8a9a"/>
        <text x="11" y="130" text-anchor="middle" font-size="10" fill="#475569">${c.label.slice(0, 8)}</text>
        <text x="11" y="${118 - h}" text-anchor="middle" font-size="10" fill="#0f172a" font-weight="600">${s / 1000}k</text>
      </g>`;
    }).join('')}
  </svg>`;
}
