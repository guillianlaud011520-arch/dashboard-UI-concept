/* =========================================================
   Dashboard UI Concept — interactivity
   ========================================================= */

/* ---------- Helpers ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const COLORS = {
  primary: '#6ed7ff',
  accent: '#ff6b8d',
  violet: '#a78bfa',
  amber: '#fbbf24',
  green: '#34d399',
  muted: '#9cb3d0',
  grid: 'rgba(255,255,255,0.08)',
};

const avatarPalette = [
  ['#6ed7ff', '#ff6b8d'],
  ['#a78bfa', '#6ed7ff'],
  ['#fbbf24', '#ff6b8d'],
  ['#34d399', '#6ed7ff'],
  ['#ff6b8d', '#a78bfa'],
  ['#6ed7ff', '#a78bfa'],
];

function initials(name) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function avatarGradient(name) {
  const idx = name.charCodeAt(0) % avatarPalette.length;
  const [a, b] = avatarPalette[idx];
  return `linear-gradient(135deg, ${a}, ${b})`;
}

function fmtMoney(n) {
  return '$' + n.toLocaleString('en-US');
}

/* ---------- Sidebar (mobile drawer) ---------- */
const sidebar = $('#sidebar');
const backdrop = $('#sidebarBackdrop');

function openSidebar() {
  sidebar.classList.add('open');
  backdrop.classList.add('show');
}
function closeSidebar() {
  sidebar.classList.remove('open');
  backdrop.classList.remove('show');
}

$('#menuToggle')?.addEventListener('click', openSidebar);
$('#sidebarClose')?.addEventListener('click', closeSidebar);
backdrop?.addEventListener('click', closeSidebar);

/* ---------- View switching ---------- */
const viewMeta = {
  overview: { title: 'Overview', subtitle: "Welcome back, Guillian — here's what's happening today." },
  analytics: { title: 'Analytics', subtitle: 'Deep dive into traffic, engagement, and conversions.' },
  customers: { title: 'Customers', subtitle: 'Manage your customer base and segments.' },
  orders: { title: 'Orders', subtitle: 'Track and fulfill incoming orders.' },
  messages: { title: 'Messages', subtitle: 'Your inbox and customer conversations.' },
  settings: { title: 'Settings', subtitle: 'Configure your workspace and preferences.' },
  help: { title: 'Help Center', subtitle: 'Guides, docs, and support contacts.' },
};

$$('.nav-item').forEach((item) => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    $$('.nav-item').forEach((n) => n.classList.remove('active'));
    item.classList.add('active');
    const view = item.dataset.view;
    const meta = viewMeta[view] || viewMeta.overview;
    $('#viewTitle').textContent = meta.title;
    $('#viewSubtitle').textContent = meta.subtitle;
    closeSidebar();
  });
});

/* ---------- KPI count-up animation ---------- */
function animateCount(el) {
  const target = parseFloat(el.dataset.count);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const decimals = parseInt(el.dataset.decimals || '0', 10);
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = target * eased;
    el.textContent = prefix + val.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const kpiObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        kpiObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.4 }
);

$$('.kpi-value').forEach((el) => kpiObserver.observe(el));

/* ---------- Chart.js global defaults ---------- */
Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
Chart.defaults.color = COLORS.muted;
Chart.defaults.borderColor = COLORS.grid;
Chart.defaults.plugins.legend.display = false;

const tooltipStyle = {
  backgroundColor: 'rgba(4,10,24,0.95)',
  borderColor: 'rgba(255,255,255,0.16)',
  borderWidth: 1,
  titleColor: '#f4f7fb',
  bodyColor: '#9cb3d0',
  padding: 12,
  cornerRadius: 12,
  displayColors: false,
  titleFont: { weight: '700', size: 13 },
  bodyFont: { size: 12 },
};

/* ---------- Area chart (Revenue) ---------- */
const areaData = {
  '7d': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    values: [3200, 4100, 3800, 5200, 4900, 6100, 5400],
  },
  '30d': {
    labels: ['W1', 'W2', 'W3', 'W4', 'W5'],
    values: [18400, 22100, 19800, 27600, 24800],
  },
  '12m': {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    values: [42, 38, 51, 47, 58, 63, 61, 72, 68, 79, 74, 84].map((v) => v * 1000),
  },
};

const areaCtx = $('#areaChart');
let areaGradient = null;
function makeAreaGradient(ctx) {
  const h = ctx.canvas.height || 300;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(110,215,255,0.45)');
  g.addColorStop(1, 'rgba(110,215,255,0.02)');
  return g;
}

const areaChart = new Chart(areaCtx, {
  type: 'line',
  data: {
    labels: areaData['30d'].labels,
    datasets: [
      {
        label: 'Revenue',
        data: areaData['30d'].values,
        borderColor: COLORS.primary,
        backgroundColor: (c) => makeAreaGradient(c.chart.ctx),
        borderWidth: 2.5,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: COLORS.primary,
        pointHoverBorderColor: '#04101f',
        pointHoverBorderWidth: 2,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      tooltip: {
        ...tooltipStyle,
        callbacks: { label: (ctx) => 'Revenue: ' + fmtMoney(ctx.parsed.y) },
      },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false } },
      y: {
        grid: { color: COLORS.grid },
        border: { display: false },
        ticks: { callback: (v) => '$' + v / 1000 + 'k' },
      },
    },
  },
});

/* Range toggle */
$$('#rangeToggle .seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    $$('#rangeToggle .seg-btn').forEach((b) => {
      b.classList.remove('active');
      b.removeAttribute('aria-selected');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    const range = btn.dataset.range;
    const d = areaData[range];
    areaChart.data.labels = d.labels;
    areaChart.data.datasets[0].data = d.values;
    areaChart.update();
  });
});

/* ---------- Donut chart (Traffic sources) ---------- */
const donutData = [
  { label: 'Organic Search', value: 42, color: COLORS.primary },
  { label: 'Direct', value: 26, color: COLORS.accent },
  { label: 'Social', value: 18, color: COLORS.violet },
  { label: 'Referral', value: 14, color: COLORS.amber },
];

new Chart($('#donutChart'), {
  type: 'doughnut',
  data: {
    labels: donutData.map((d) => d.label),
    datasets: [
      {
        data: donutData.map((d) => d.value),
        backgroundColor: donutData.map((d) => d.color),
        borderColor: 'rgba(4,10,24,0.9)',
        borderWidth: 3,
        hoverOffset: 8,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      tooltip: {
        ...tooltipStyle,
        callbacks: { label: (ctx) => ctx.label + ': ' + ctx.parsed + '%' },
      },
    },
  },
});

/* Donut legend */
const legendEl = $('#donutLegend');
donutData.forEach((d) => {
  const li = document.createElement('li');
  li.innerHTML = `<span class="dot" style="background:${d.color}"></span>
    <span class="label">${d.label}</span>
    <span class="value">${d.value}%</span>`;
  legendEl.appendChild(li);
});

/* ---------- Bar chart (Sales by category) ---------- */
new Chart($('#barChart'), {
  type: 'bar',
  data: {
    labels: ['Electronics', 'Apparel', 'Home', 'Beauty', 'Sports', 'Books'],
    datasets: [
      {
        label: 'Sales',
        data: [8200, 6400, 5100, 4300, 3800, 2100],
        backgroundColor: (c) => {
          const g = c.chart.ctx.createLinearGradient(0, 0, 0, 220);
          g.addColorStop(0, COLORS.primary);
          g.addColorStop(1, 'rgba(110,215,255,0.15)');
          return g;
        },
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 38,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      tooltip: {
        ...tooltipStyle,
        callbacks: { label: (ctx) => 'Sales: ' + fmtMoney(ctx.parsed.y) },
      },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false } },
      y: {
        grid: { color: COLORS.grid },
        border: { display: false },
        ticks: { callback: (v) => '$' + v / 1000 + 'k' },
      },
    },
  },
});

/* ---------- Transactions table ---------- */
const transactions = [
  { id: '#ORD-7841', customer: 'Sarah Johnson', date: '2026-07-28', amount: 1280, status: 'paid' },
  { id: '#ORD-7840', customer: 'Michael Chen', date: '2026-07-28', amount: 540, status: 'pending' },
  { id: '#ORD-7839', customer: 'Emma Wilson', date: '2026-07-27', amount: 2150, status: 'paid' },
  { id: '#ORD-7838', customer: 'James Rodriguez', date: '2026-07-27', amount: 780, status: 'failed' },
  { id: '#ORD-7837', customer: 'Olivia Brown', date: '2026-07-26', amount: 960, status: 'paid' },
  { id: '#ORD-7836', customer: 'Daniel Lee', date: '2026-07-26', amount: 1320, status: 'pending' },
  { id: '#ORD-7835', customer: 'Sophia Martinez', date: '2026-07-25', amount: 410, status: 'paid' },
  { id: '#ORD-7834', customer: 'David Garcia', date: '2026-07-25', amount: 1840, status: 'paid' },
  { id: '#ORD-7833', customer: 'Ava Thompson', date: '2026-07-24', amount: 670, status: 'failed' },
  { id: '#ORD-7832', customer: 'Noah White', date: '2026-07-24', amount: 1090, status: 'pending' },
];

const txnBody = $('#txnBody');
let currentFilter = 'all';
let sortKey = 'date';
let sortDir = 'desc';

function renderTable() {
  let rows = transactions.slice();

  if (currentFilter !== 'all') {
    rows = rows.filter((r) => r.status === currentFilter);
  }

  rows.sort((a, b) => {
    let av = a[sortKey];
    let bv = b[sortKey];
    if (sortKey === 'customer') {
      av = av.toLowerCase();
      bv = bv.toLowerCase();
    }
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  txnBody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td class="txn-id">${r.id}</td>
        <td>
          <div class="txn-customer">
            <span class="txn-avatar" style="background:${avatarGradient(r.customer)}">${initials(r.customer)}</span>
            <span>${r.customer}</span>
          </div>
        </td>
        <td>${new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
        <td class="txn-amount">${fmtMoney(r.amount)}</td>
        <td><span class="status-badge status-${r.status}">${r.status[0].toUpperCase() + r.status.slice(1)}</span></td>
      </tr>`
    )
    .join('');

  // Update sort indicators
  $$('.data-table thead th').forEach((th) => {
    th.classList.remove('sort-asc', 'sort-desc');
    if (th.dataset.sort === sortKey) {
      th.classList.add(sortDir === 'asc' ? 'sort-asc' : 'sort-desc');
    }
  });
}

renderTable();

/* Sort headers */
$$('.data-table thead th').forEach((th) => {
  th.addEventListener('click', () => {
    const key = th.dataset.sort;
    if (sortKey === key) {
      sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      sortKey = key;
      sortDir = 'asc';
    }
    renderTable();
  });
});

/* Filter chips */
$$('.table-filter .chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    $$('.table-filter .chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    currentFilter = chip.dataset.filter;
    renderTable();
  });
});

/* ---------- Animate goal bars on load ---------- */
window.addEventListener('load', () => {
  setTimeout(() => {
    $$('.bar span').forEach((span) => {
      const w = span.style.width;
      span.style.width = '0';
      requestAnimationFrame(() => {
        span.style.width = w;
      });
    });
  }, 200);
});