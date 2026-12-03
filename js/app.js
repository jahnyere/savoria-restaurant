
import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const $ = (s) => document.querySelector(s),
  N = (n) => '₦' + n.toLocaleString('en-NG');

const go = () => location.replace('login.html');
const D = (y, m, d) => new Date(y, m, d, 12);
const add = (d, n) => D(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (a, b) => !!a && !!b && a.getTime() === b.getTime();

const n0 = new Date(),
  TD = D(n0.getFullYear(), n0.getMonth(), n0.getDate());

const mon = (d) => add(d, -((d.getDay() + 6) % 7));

// Records come from the database in the next step. Until then everything is empty.
const ORDERS = [], SPEND = [], STOCK = [], PAYMENTS = [];

const PR = [
  ['Today', () => [TD, TD]],
  ['Yesterday', () => { const y = add(TD, -1); return [y, y]; }],
  ['Last 7 days', () => [add(TD, -6), TD]],
  ['This week', () => [mon(TD), TD]],
  ['Last week', () => { const m = add(mon(TD), -7); return [m, add(m, 6)]; }],
  ['This month', () => [D(TD.getFullYear(), TD.getMonth(), 1), TD]],
  ['Last month', () => {
    const y = TD.getFullYear(), m = TD.getMonth();
    return [D(y, m - 1, 1), D(y, m, 0)];
  }],
  ['Custom', null]
];

const fmt = (d) => d.toLocaleDateString('en-NG', {
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});

const txt = (a, b) => same(a, b) ? fmt(a) : fmt(a) + ' to ' + fmt(b);

const pname = (a, b) => {
  for (let i = 0; i < PR.length - 1; i++) {
    const r = PR[i][1]();
    if (same(r[0], a) && same(r[1], b)) return PR[i][0];
  }
  return 'Custom';
};

let cur = [TD, TD], a = TD, b = TD,
  pick = false, vy = TD.getFullYear(), vm = TD.getMonth();

const row = (l, v, s) =>
  `<div class="card k"><small>${l}</small><b>${v}</b><span>${s}</span></div>`;

function kp() {
  const from = new Date(cur[0].getFullYear(), cur[0].getMonth(), cur[0].getDate());
  const to = new Date(cur[1].getFullYear(), cur[1].getMonth(), cur[1].getDate() + 1);

  const inr = (x) => x.at >= from && x.at < to;
  const O = ORDERS.filter(inr);

  const s = O.reduce((t, x) => t + x.total, 0);
  const o = SPEND.filter(inr).reduce((t, x) => t + x.amount, 0);
  const n = O.length;

  $('#drl').textContent = pname(cur[0], cur[1]) + ': ' + txt(cur[0], cur[1]);

  $('#k').innerHTML =
    row('Sales', N(s), n ? 'Money in from orders' : 'No sales in this period') +
    row('Money out', N(o), o ? 'Purchases and expenses' : 'Nothing recorded') +
    row('Estimated profit', N(s - o), s ? Math.round((s - o) / s * 100) + '% of sales' : 'Needs sales first') +
    row('Orders', n, n ? 'Average ' + N(Math.round(s / n)) + ' per order' : 'No orders yet');
}

const empty = (m) => `<p class="foot">${m}</p>`;

function body() {
  const low = STOCK.filter((s) => s.qty <= s.reorder).length;
  const pend = ORDERS.filter((o) => o.status === 'pending').length;

  const c = [
    pend && pend + ' orders waiting for confirmation',
    low && low + ' items low or out of stock'
  ].filter(Boolean);

  $('#ch').innerHTML = c.length
    ? c.map((t) => `<span class="chip">${t}</span>`).join('')
    : '<span class="chip" style="border-left-color:#1D5A37">Nothing needs attention</span>';

  $('#ot').innerHTML = ORDERS.length
    ? ''
    : '<tr><td colspan="6">' + empty('No transactions yet. Orders will appear here once you record a sale.') + '</td></tr>';

  $('#sk').innerHTML = STOCK.length ? '' : empty('No stock items yet.');
  $('#py').innerHTML = PAYMENTS.length ? '' : empty('No payments recorded yet.');
}

function draw() {
  const e = b || a;
  const first = D(vy, vm, 1);
  const lead = (first.getDay() + 6) % 7;
  const n = D(vy, vm + 1, 0).getDate();

  let h = '';

  $('#mt').textContent = first.toLocaleDateString('en-NG', {
    month: 'long',
    year: 'numeric'
  });

  for (let i = 0; i < lead; i++) h += '<span></span>';

  for (let i = 1; i <= n; i++) {
    const d = D(vy, vm, i), c = [];

    if (same(d, a)) c.push('st');
    if (same(d, e)) c.push('en');
    if (d > a && d < e) c.push('in');
    if (same(d, TD)) c.push('td');

    h += `<button type="button" data-d="${i}" class="${c.join('')}"${d > TD ? ' disabled' : ''} aria-label="${d.toDateString()}">${i}</button>`;
  }

  $('#dg').innerHTML = h;

  $('#nm').disabled = vy === TD.getFullYear() && vm === TD.getMonth();

  const nm = pname(a, e);

  $('#pre').innerHTML = PR.map((p) =>
    `<li><button type="button" data-p="${p[0]}"${p[0] === nm ? ' aria-current="true"' : ''}>${p[0]}</button></li>`
  ).join('');

  $('#pr').textContent = txt(a, e);
}

function open(o) {
  $('#pop').hidden = !o;
  $('#drb').setAttribute('aria-expanded', o);

  if (o) {
    a = cur[0];
    b = cur[1];
    pick = false;
    vy = a.getFullYear();
    vm = a.getMonth();
    draw();
  }
}

$('#drb').addEventListener('click', () => open($('#pop').hidden));
$('#cn').addEventListener('click', () => open(false));

$('#ap').addEventListener('click', () => {
  cur = [a, b || a];
  kp();
  open(false);
});

$('#pm').addEventListener('click', () => {
  const d = D(vy, vm - 1, 1);
  vy = d.getFullYear();
  vm = d.getMonth();
  draw();
});

$('#nm').addEventListener('click', () => {
  const d = D(vy, vm + 1, 1);
  vy = d.getFullYear();
  vm = d.getMonth();
  draw();
});

$('#dg').addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t || t.disabled) return;

  const d = D(vy, vm, +t.dataset.d);

  if (!pick) {
    a = d;
    b = null;
    pick = true;
  } else {
    if (d < a) {
      b = a;
      a = d;
    } else {
      b = d;
    }
    pick = false;
  }

  draw();
});

$('#pre').addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;

  for (let i = 0; i < PR.length - 1; i++) {
    if (PR[i][0] === t.dataset.p) {
      const r = PR[i][1]();
      a = r[0];
      b = r[1];
      pick = false;
      vy = a.getFullYear();
      vm = a.getMonth();
    }
  }

  draw();
});

document.addEventListener('click', (e) => {
  if (!$('#pop').hidden && !$('.dp').contains(e.target)) open(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') open(false);
});

$('#so').addEventListener('click', () => signOut(auth).then(go));

const bg = $('#bg'), sd = $('#side');

bg.addEventListener('click', () => {
  const o = sd.classList.toggle('open');
  bg.setAttribute('aria-expanded', o);
});

// Firebase authentication and dashboard protection.
onAuthStateChanged(auth, (u) => {
  if (!u) return go();

  // Reveal the dashboard only after Firebase confirms authentication.
  document.body.classList.remove('auth-checking');

  $('#who').textContent = u.email || u.displayName || 'Signed in';

  $('#dt').textContent = new Date().toLocaleDateString('en-NG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  kp();
  body();
});
