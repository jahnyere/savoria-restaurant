
import { app, auth, db } from "./firebase.js";
import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { collection, doc, getDoc, setDoc, addDoc, updateDoc, onSnapshot, query, where, orderBy, limit, Timestamp, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { onAuthStateChanged, signOut, getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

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
let ORDERS = [], SPEND = [], STOCK = [], RID = null, ME = null, CAN = {}, unsubs = [];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const col = (n) => collection(db, "restaurants", RID, n);
const toast = (t) => { const e = document.createElement("div"); e.className = "toast"; e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2500); };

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
  const O = ORDERS.filter(inr).filter((x) => x.status !== 'cancel');

  const s = O.reduce((t, x) => t + x.total, 0);
  const o = SPEND.filter(inr).reduce((t, x) => t + x.amount, 0);
  const n = O.length;

  $('#drl').textContent = pname(cur[0], cur[1]) + ': ' + txt(cur[0], cur[1]);

  $('#k').innerHTML =
    row('Sales', N(s), n ? 'Money in from orders' : 'No sales in this period') +
    (CAN.money ? row('Money out', N(o), o ? 'Purchases and expenses' : 'Nothing recorded') +
    row('Estimated profit', N(s - o), s ? Math.round((s - o) / s * 100) + '% of sales' : 'Needs sales first') : '') +
    row('Orders', n, n ? 'Average ' + N(Math.round(s / n)) + ' per order' : 'No orders yet');
}

const STS = [['pending','Pending'],['prep','Preparing'],['out','Out for delivery'],['done','Completed'],['cancel','Cancelled']];
const ST = Object.fromEntries(STS);
const hm = (d) => d.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });

function body() {
  const low = STOCK.filter((s) => s.qty <= s.reorder).length;
  const pend = ORDERS.filter((o) => o.status === 'pending').length;
  const UP = ORDERS.filter((o) => o.pay === 'unpaid' && o.status !== 'cancel'), unp = UP.length, unpAmt = UP.reduce((t, o) => t + o.total, 0);
  const c = [
    pend && pend + ' orders waiting for confirmation',
    unp && unp + ' unpaid orders (' + N(unpAmt) + ')',
    low && low + ' items low or out of stock'
  ].filter(Boolean);
  $('#ch').innerHTML = c.length
    ? c.map((t) => `<span class="chip">${t}</span>`).join('')
    : '<span class="chip" style="border-left-color:#1D5A37">Nothing needs attention</span>';

  $('#ot').innerHTML = ORDERS.length ? ORDERS.slice(0, 50).map((o) => `<tr>
    <td><b>${esc(o.no)}</b><br><small class="foot">${hm(o.at)}</small></td><td>${esc(o.customer || 'Walk-in')}</td><td>${esc(o.type)}</td><td>${N(o.total)}</td>
    <td>${o.pay === 'paid' ? `<span class="b paid">Paid · ${esc(o.method)}</span>` : (CAN.sell ? `<button class="sm" data-pay="${o.id}">Mark paid</button>` : '<span class="b unpaid">Unpaid</span>')}</td>
    <td><select data-st="${o.id}" aria-label="Order status">${STS.map((s) => `<option value="${s[0]}"${s[0] === o.status ? ' selected' : ''}>${s[1]}</option>`).join('')}</select></td></tr>`).join('')
    : '<tr><td colspan="6"><p class="foot">No transactions in this period. Tap “New sale” to record one.</p></td></tr>';

  $('#sk').innerHTML = STOCK.length ? STOCK.map((s) => {
    const pct = Math.min(100, s.reorder ? Math.round(s.qty / (s.reorder * 3) * 100) : 100), lo = s.qty <= s.reorder;
    return `<div><p><span>${esc(s.name)}</span><span><b>${s.qty} ${esc(s.unit)}</b> ${s.qty <= 0 ? '<span class="b out">Out</span>' : lo ? '<span class="b low">Low</span>' : ''}${CAN.money ? ` <button class="sm" data-q="${s.id}">Update</button>` : ''}</span></p><div class="bar"><i class="${lo ? 'w' : ''}" style="width:${pct}%"></i></div></div>`;
  }).join('') : '<p class="foot">No stock items yet.</p>';

  const by = {};
  ORDERS.filter((o) => o.pay === 'paid' && o.status !== 'cancel').forEach((o) => by[o.method] = (by[o.method] || 0) + o.total);
  const tot = Object.values(by).reduce((t, x) => t + x, 0);
  $('#py').innerHTML = tot ? Object.entries(by).map(([m, v]) => `<div><p><span>${esc(m)}</span><b>${N(v)}</b></p><div class="bar"><i style="width:${Math.round(v / tot * 100)}%"></i></div></div>`).join('') : '<p class="foot">No payments in this period.</p>';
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
  sub();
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

// Live data for the selected date range.
function sub() {
  unsubs.forEach((u) => u()); unsubs = [];
  const f = new Date(cur[0].getFullYear(), cur[0].getMonth(), cur[0].getDate()), t = new Date(cur[1].getFullYear(), cur[1].getMonth(), cur[1].getDate() + 1);
  const rng = [where('at', '>=', Timestamp.fromDate(f)), where('at', '<', Timestamp.fromDate(t)), orderBy('at', 'desc'), limit(500)];
  const fail = (e) => { console.error(e); toast('Could not load some data.'); };
  unsubs.push(onSnapshot(query(col('orders'), ...rng), (s) => {
    ORDERS = s.docs.map((d) => ({ id: d.id, ...d.data(), at: d.data().at.toDate() })); kp(); body();
  }, fail));
  if (CAN.money) unsubs.push(onSnapshot(query(col('expenses'), ...rng), (s) => {
    SPEND = s.docs.map((d) => ({ id: d.id, ...d.data(), at: d.data().at.toDate() })); kp();
  }, fail));
  kp(); body();
}

const dlg = (id) => $(id);
document.querySelectorAll('[data-x]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
const rows = (n = '', q = 1, p = '', lock = false) => {
  const d = document.createElement('div'); d.className = 'r3';
  d.innerHTML = '<input placeholder="Item" aria-label="Item" maxlength="60"><span class="qs"><button type="button" class="qb" data-d="-1" aria-label="One less">−</button><input type="number" min="1" aria-label="Quantity"><button type="button" class="qb" data-d="1" aria-label="One more">+</button></span><input type="number" min="0" placeholder="₦ each" aria-label="Price each"><button type="button" class="rm" aria-label="Remove item">✕</button>';
  const i = d.querySelectorAll('input'); i[0].value = n; i[1].value = q; i[2].value = p;
  if (lock) { i[0].readOnly = true; if (!CAN.money) i[2].readOnly = true; }
  $('#its').append(d);
};
let MENU = [];
const live = () => MENU.filter((m) => m.active !== false);
const grid = () => { $('#mg').innerHTML = live().map((m) => `<button type="button" class="mi" data-m="${m.id}">${esc(m.name)}<small>${N(m.price)}</small></button>`).join(''); $('#mg').hidden = !live().length; };
$('#mg').addEventListener('click', (e) => {
  const b = e.target.closest('.mi'), m = b && MENU.find((x) => x.id === b.dataset.m); if (!m) return;
  const r = [...$('#its').children].find((r) => { const i = r.querySelectorAll('input'); return i[0].readOnly && i[0].value === m.name; });
  if (r) { const q = r.querySelectorAll('input')[1]; q.value = +q.value + 1; }
  else { const em = [...$('#its').children].find((r) => !r.querySelector('input').value.trim()); if (em) em.remove(); rows(m.name, 1, m.price, true); }
  $('#tt').textContent = N(sum());
});
const menuList = () => { $('#ml').innerHTML = MENU.length ? MENU.map((m) => `<div class="ml"><span>${esc(m.name)} <b>${N(m.price)}</b>${m.active === false ? ' <span class="b low">Hidden</span>' : ''}</span><span><button type="button" class="sm" data-e="${m.id}">Edit</button> <button type="button" class="sm" data-h="${m.id}">${m.active === false ? 'Show' : 'Hide'}</button></span></div>`).join('') : '<p class="foot">No dishes yet. Add your first one below.</p>'; };
const sum = () => [...$('#its').children].reduce((t, r) => { const i = r.querySelectorAll('input'); return t + (Math.round(+i[1].value) || 0) * (Math.round(+i[2].value) || 0); }, 0);
$('#its').addEventListener('input', () => $('#tt').textContent = N(sum()));
$('#ai').addEventListener('click', () => rows());
$('#its').addEventListener('click', (e) => {
  const q = e.target.closest('.qb');
  if (q) { const i = q.parentElement.querySelector('input'); i.value = Math.max(1, (+i.value || 1) + +q.dataset.d); $('#tt').textContent = N(sum()); return; }
  const b = e.target.closest('.rm'); if (!b) return;
  if ($('#its').children.length > 1) b.parentElement.remove();
  else b.parentElement.querySelectorAll('input').forEach((i, n) => i.value = n === 1 ? 1 : '');
  $('#tt').textContent = N(sum());
});
$('#bs').addEventListener('click', () => { $('#f-s').reset(); $('#its').innerHTML = ''; grid(); if (!live().length) rows(); $('#tt').textContent = N(0); $('#e-s').textContent = ''; dlg('#d-s').showModal(); });
$('#bx').addEventListener('click', () => { $('#f-x').reset(); $('#e-x').textContent = ''; dlg('#d-x').showModal(); });
$('#bk').addEventListener('click', () => { $('#f-k').reset(); $('#e-k').textContent = ''; dlg('#d-k').showModal(); });

const save = (id, err, fn) => $(id).addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.submitter, fd = Object.fromEntries(new FormData(e.target));
  try { btn.disabled = true; await fn(fd); e.target.closest('dialog').close(); toast('Saved'); }
  catch (x) { console.error(x); $(err).textContent = x.message || 'Could not save. Try again.'; }
  btn.disabled = false;
});

save('#f-s', '#e-s', async (f) => {
  const items = [...$('#its').children].map((r) => { const i = r.querySelectorAll('input'); return { name: i[0].value.trim(), qty: Math.round(+i[1].value), price: Math.round(+i[2].value) }; }).filter((x) => x.name);
  if (!items.length || items.some((x) => !(x.qty > 0) || !(x.price >= 0))) throw new Error('Add at least one item with quantity and price.');
  if (items.reduce((t, x) => t + x.qty * x.price, 0) <= 0) throw new Error('The total is ₦0. Enter a price for each item.');
  await addDoc(col('orders'), {
    no: 'S' + Date.now().toString(36).slice(-5).toUpperCase(), customer: f.c.trim(), type: f.t, items, total: items.reduce((t, x) => t + x.qty * x.price, 0),
    pay: f.p, method: f.p === 'paid' ? f.m : '', status: f.t === 'delivery' || f.t === 'pickup' ? 'pending' : 'prep', branch: 'main', by: ME.uid, at: serverTimestamp()
  });
});
save('#f-x', '#e-x', async (f) => {
  const a = Math.round(+f.a); if (!(a > 0)) throw new Error('Enter a valid amount.');
  await addDoc(col('expenses'), { kind: f.k, supplier: f.s.trim(), item: f.i.trim(), amount: a, branch: 'main', by: ME.uid, at: serverTimestamp() });
});
save('#f-k', '#e-k', async (f) => {
  await addDoc(col('stock'), { name: f.n.trim(), unit: f.u, qty: +f.q, reorder: +f.r, branch: 'main' });
});

$('#ot').addEventListener('change', (e) => { const id = e.target.dataset.st; if (id) updateDoc(doc(col('orders'), id), { status: e.target.value }).catch(() => toast('Not allowed for your role.')); });
$('#ot').addEventListener('click', (e) => { const id = e.target.dataset.pay; if (!id) return; const m = prompt('Paid by? Cash, Transfer, POS or Card', 'Cash'); if (m) updateDoc(doc(col('orders'), id), { pay: 'paid', method: m.trim().slice(0, 12) }).catch(() => toast('Not allowed for your role.')); });
$('#sk').addEventListener('click', (e) => {
  const id = e.target.dataset.q, s = STOCK.find((x) => x.id === id); if (!s) return;
  const v = prompt('New quantity for ' + s.name + ' (' + s.unit + ')', s.qty);
  if (v !== null && v.trim() !== '' && +v >= 0) updateDoc(doc(col('stock'), id), { qty: +v });
});

const endEdit = () => { const F = $('#f-m'); F.reset(); F.i.value = ''; $('#sv-m').textContent = 'Save dish'; };
$('#bm').addEventListener('click', (e) => { e.preventDefault(); endEdit(); $('#e-m').textContent = ''; menuList(); sd.classList.remove('open'); dlg('#d-m').showModal(); });
$('#ml').addEventListener('click', (e) => {
  const t = e.target, F = $('#f-m');
  if (t.dataset.e) { const m = MENU.find((x) => x.id === t.dataset.e); F.i.value = m.id; $('#sv-m').textContent = 'Update dish'; F.n.value = m.name; F.p.value = m.price; F.n.focus(); }
  if (t.dataset.h) { const m = MENU.find((x) => x.id === t.dataset.h); updateDoc(doc(col('menu'), m.id), { active: m.active === false }).catch(() => toast('Not allowed for your role.')); }
});
$('#f-m').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), p = Math.round(+f.p);
  if (!f.n.trim() || !(p > 0)) { $('#e-m').textContent = 'Enter a dish name and a price above ₦0.'; return; }
  try {
    const d = { name: f.n.trim(), price: p };
    if (f.i) await updateDoc(doc(col('menu'), f.i), d); else await addDoc(col('menu'), { ...d, active: true, branch: 'main' });
    endEdit(); $('#e-m').textContent = ''; toast('Saved');
  } catch (x) { console.error(x); $('#e-m').textContent = 'Could not save. Try again.'; }
});

let STAFF = [];
const ROLES = { manager: 'Manager', cashier: 'Cashier', waiter: 'Waiter', kitchen: 'Kitchen', rider: 'Rider' };
const staffList = () => {
  const L = STAFF.filter((s) => s.id !== ME.uid && s.role !== 'owner');
  $('#tl').innerHTML = L.length ? L.map((s) => `<div class="ml"><span><b>${esc(s.name || s.email)}</b>${s.active === false ? ' <span class="b low">Disabled</span>' : ''}<br><small class="foot">${esc(s.email)}</small></span><span><select data-r="${s.id}" aria-label="Role">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}"${k === s.role ? ' selected' : ''}>${v}</option>`).join('')}</select> <button type="button" class="sm" data-a="${s.id}">${s.active === false ? 'Enable' : 'Disable'}</button></span></div>`).join('') : '<p class="foot">No staff yet. Add your first person below.</p>';
};
$('#bt').addEventListener('click', (e) => { e.preventDefault(); $('#f-t').reset(); $('#e-t').textContent = ''; staffList(); sd.classList.remove('open'); dlg('#d-t').showModal(); });
$('#tl').addEventListener('change', (e) => { const id = e.target.dataset.r; if (id) updateDoc(doc(db, 'users', id), { role: e.target.value }).then(() => toast('Role updated')).catch(() => toast('Could not change role.')); });
$('#tl').addEventListener('click', (e) => { const id = e.target.dataset.a, s = STAFF.find((x) => x.id === id); if (s) updateDoc(doc(db, 'users', id), { active: s.active === false }).catch(() => toast('Could not update.')); });
$('#f-t').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)), er = $('#e-t'), btn = $('#sv-t'), em = f.e.trim().toLowerCase();
  if (!f.n.trim() || !em || f.p.length < 6) { er.textContent = 'Enter a name, an email and a password of at least 6 characters.'; return; }
  btn.disabled = true; er.textContent = '';
  // A second app instance creates the login, so the owner stays signed in.
  const sec = initializeApp(app.options, 'staff-' + Date.now()), a2 = getAuth(sec);
  try {
    const c = await createUserWithEmailAndPassword(a2, em, f.p);
    await setDoc(doc(db, 'users', c.user.uid), { rid: RID, role: f.r, name: f.n.trim(), email: em, active: true });
    e.target.reset(); toast('Staff added. Share their email and password.');
  } catch (x) {
    console.error(x);
    er.textContent = x.code === 'auth/email-already-in-use' ? 'That email already has an account.' : x.code === 'auth/weak-password' ? 'Choose a stronger password.' : x.code === 'auth/invalid-email' ? 'That email is not valid.' : 'Could not add this person. Try again.';
  }
  await signOut(a2).catch(() => {}); await deleteApp(sec).catch(() => {}); btn.disabled = false;
});

// Authentication, then check the owner has given this person access.
onAuthStateChanged(auth, async (u) => {
  if (!u) return go();
  let p;
  try { p = await getDoc(doc(db, 'users', u.uid)); } catch (e) { p = null; }
  if (!p || !p.exists() || p.data().active === false) { await signOut(auth); return location.replace('login.html?denied=1'); }
  ME = { uid: u.uid, ...p.data() }; RID = ME.rid;
  const r = ME.role;
  CAN = { money: ['owner', 'manager'].includes(r), sell: ['owner', 'manager', 'cashier', 'waiter'].includes(r) };
  $('#bs').hidden = !CAN.sell;
  document.querySelectorAll('[data-mgr]').forEach((x) => x.hidden = !CAN.money);
  document.querySelectorAll('[data-own]').forEach((x) => x.hidden = r !== 'owner');
  document.body.classList.remove('auth-checking');
  $('#who').textContent = (u.email || u.displayName || 'Signed in') + ' · ' + r;
  $('#dt').textContent = new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  onSnapshot(col('stock'), (s) => { STOCK = s.docs.map((d) => ({ id: d.id, ...d.data() })); body(); }, console.error);
  onSnapshot(col('menu'), (s) => { MENU = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((x, y) => x.name.localeCompare(y.name)); menuList(); grid(); }, console.error);
  if (r === 'owner') onSnapshot(query(collection(db, 'users'), where('rid', '==', RID)), (s) => { STAFF = s.docs.map((d) => ({ id: d.id, ...d.data() })); staffList(); }, console.error);
  sub();
});
