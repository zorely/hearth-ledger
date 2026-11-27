// Hearth & Ledger — hand-drawn SVG charts. No libraries, no network: every
// chart is an inline SVG built from the household's own numbers.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Donut of spending by category. segments: [{label, value, color}]. */
export function donutChart(segments, { size = 260, thickness = 42 } = {}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const arcs = segments.filter((s) => s.value > 0).map((s) => {
    const frac = s.value / total;
    const dash = `${(frac * circ).toFixed(1)} ${(circ - frac * circ).toFixed(1)}`;
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${thickness}" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += frac * circ;
    return el;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category donut chart" class="chart-svg">
    ${arcs}
    <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">${'$' + Math.round(total).toLocaleString('en-US')}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">spent this month</text>
  </svg>`;
}

/** Vertical bars. series: [{label, value}]. */
export function barChart(series, { height = 220, color = '#20604f', format = (v) => '$' + Math.round(v).toLocaleString('en-US'), width = 560 } = {}) {
  const max = Math.max(...series.map((s) => s.value), 1);
  const padL = 56;
  const padB = 28;
  const padT = 26;
  const plotW = width - padL - 16;
  const plotH = height - padT - padB;
  const bw = Math.min(46, (plotW / series.length) * 0.6);
  const step = plotW / series.length;
  const bars = series.map((s, i) => {
    const h = Math.max(2, (s.value / max) * plotH);
    const x = padL + i * step + (step - bw) / 2;
    const y = padT + plotH - h;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${color}"><title>${esc(s.label)}: ${format(s.value)}</title></rect>
    <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="chart-value">${format(s.value)}</text>
    <text x="${(x + bw / 2).toFixed(1)}" y="${(height - 8).toFixed(1)}" text-anchor="middle" class="chart-label">${esc(s.label)}</text>`;
  }).join('');
  const grid = [0, 0.5, 1].map((f) => {
    const y = padT + plotH * (1 - f);
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - 16}" y2="${y.toFixed(1)}" class="chart-grid" />
    <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="chart-label">${format(max * f)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart" class="chart-svg">${grid}${bars}</svg>`;
}

/** Line chart with area fill. series: [{label, value}]. */
export function lineChart(series, { height = 220, color = '#20604f', format = (v) => '$' + Math.round(v).toLocaleString('en-US'), width = 560 } = {}) {
  const max = Math.max(...series.map((s) => s.value), 1);
  const min = Math.min(0, ...series.map((s) => s.value));
  const padL = 56;
  const padB = 28;
  const padT = 26;
  const plotW = width - padL - 16;
  const plotH = height - padT - padB;
  const x = (i) => padL + (series.length === 1 ? plotW / 2 : (i / (series.length - 1)) * plotW);
  const y = (v) => padT + plotH * (1 - (v - min) / (max - min || 1));
  const pts = series.map((s, i) => `${x(i).toFixed(1)},${y(s.value).toFixed(1)}`).join(' ');
  const area = `${padL},${y(0).toFixed(1)} ${pts} ${(padL + plotW).toFixed(1)},${y(0).toFixed(1)}`;
  const dots = series.map((s, i) => {
    const anchor = i === 0 ? 'start' : i === series.length - 1 ? 'end' : 'middle';
    return `<circle cx="${x(i).toFixed(1)}" cy="${y(s.value).toFixed(1)}" r="4.5" fill="#fff" stroke="${color}" stroke-width="2.5"><title>${esc(s.label)}: ${format(s.value)}</title></circle>
    <text x="${x(i).toFixed(1)}" y="${(y(s.value) - 10).toFixed(1)}" text-anchor="${anchor}" class="chart-value">${format(s.value)}</text>
    <text x="${x(i).toFixed(1)}" y="${(height - 8).toFixed(1)}" text-anchor="middle" class="chart-label">${esc(s.label)}</text>`;
  }).join('');
  const grid = [0, 0.5, 1].map((f) => {
    const gy = padT + plotH * (1 - f);
    return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${width - 16}" y2="${gy.toFixed(1)}" class="chart-grid" />
    <text x="${padL - 8}" y="${(gy + 4).toFixed(1)}" text-anchor="end" class="chart-label">${format(min + (max - min) * f)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Line chart" class="chart-svg">${grid}
    <polygon points="${area}" fill="${color}" opacity="0.12" />
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />${dots}</svg>`;
}

/** Horizontal budget bars: [{label, spent, budget, color}] — drawn as HTML, not SVG. */
export function budgetBar(spent, budget) {
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
  const over = spent > budget;
  return `<div class="bar-track"><div class="bar-fill${over ? ' over' : ''}" style="width:${pct.toFixed(1)}%"></div></div>`;
}
