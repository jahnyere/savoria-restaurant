
import { app, auth, db } from "./firebase.js";
import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { collection, doc, getDoc, setDoc, addDoc, updateDoc, onSnapshot, query, where, orderBy, limit, Timestamp, serverTimestamp, increment, writeBatch }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { onAuthStateChanged, signOut, getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

let CUR = '₦', BRANCHES = ['Main branch'], BSEL = 'all', RO = [], RS = [], RK = [], REST = {}, BRLOC = {};
const $ = (s) => document.querySelector(s),
  N = (n) => (n < 0 ? '-' : '') + CUR + Math.abs(n).toLocaleString('en-NG');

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
    (CAN.see ? row('Money out', N(o), o ? 'Purchases and expenses' : 'Nothing recorded') +
    row('Estimated profit', N(s - o), s ? Math.round((s - o) / s * 100) + '% of sales' : 'Needs sales first') : '') +
    row('Orders', n, n ? 'Average ' + N(Math.round(s / n)) + ' per order' : 'No orders yet');
}

const STS = [['pending','Pending'],['prep','Preparing'],['out','Out for delivery'],['done','Completed'],['cancel','Cancelled']];
const ST = Object.fromEntries(STS);
const hm = (d) => d.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });

function body() {
  const low = STOCK.filter((s) => s.qty <= s.reorder).length;
  const rvn = RV.filter((r) => r.status === 'booked' && brOK(r) && r.at.toDateString() === new Date().toDateString()).length;
  const pend = ORDERS.filter((o) => o.status === 'pending').length;
  const UP = ORDERS.filter((o) => o.pay !== 'paid' && o.status !== 'cancel'), unp = UP.length, unpAmt = UP.reduce((t, o) => t + o.total, 0);
  const c = [
    rvn && rvn + ' reservations today',
    unp && unp + ' orders not paid yet (' + N(unpAmt) + ')',
    low && low + ' items low or out of stock'
  ].filter(Boolean);
  $('#ch').innerHTML = c.length
    ? c.map((t) => `<span class="chip">${t}</span>`).join('')
    : '<span class="chip" style="border-left-color:#1D5A37">Nothing needs attention</span>';

  $('#ot').innerHTML = ORDERS.length ? ORDERS.slice(0, 50).map((o) => `<tr>
    <td><b>${esc(o.no)}</b><br><small class="foot">${hm(o.at)}</small><br><button class="sm" data-rc="${o.id}">Receipt</button></td><td>${esc(o.customer || 'Walk-in')}${o.address ? '<br><small class="foot">' + esc(o.address) + '</small>' : ''}</td><td>${esc(o.type)}</td><td>${N(o.total)}</td>
    <td>${o.pay === 'paid' ? `<span class="b paid">Paid · ${esc(o.method)}</span>${o.ref ? '<br><small class="foot">Ref ' + esc(o.ref) + '</small>' : ''}` : o.pay === 'pending' ? `<span class="b pending">Awaiting transfer</span>${CAN.sell ? `<br><button class="sm" data-cf="${o.id}">Confirm received</button>` : ''}` : (CAN.sell ? `<button class="sm" data-pay="${o.id}">Mark paid</button>` : '<span class="b unpaid">Unpaid</span>')}</td>
    <td><select data-st="${o.id}" aria-label="Order status"${CAN.edit ? '' : ' disabled'}>${STS.map((s) => `<option value="${s[0]}"${s[0] === o.status ? ' selected' : ''}>${s[1]}</option>`).join('')}</select></td></tr>`).join('')
    : '<tr><td colspan="6"><p class="foot">No transactions in this period. Tap “New sale” to record one.</p></td></tr>';

  $('#sk').innerHTML = STOCK.length ? STOCK.map((s) => {
    const full = s.par || s.reorder * 3, pct = Math.max(0, Math.min(100, full ? Math.round(s.qty / full * 100) : 100)), lo = s.qty <= s.reorder;
    return `<div><p><span>${esc(s.name)}${BSEL === 'all' && BRANCHES.length > 1 ? ' <small class="foot">· ' + esc(nb(s.branch)) + '</small>' : ''}</span><span><b>${Math.round(s.qty * 100) / 100} ${esc(s.unit)}</b> ${s.qty <= 0 ? '<span class="b out">Out</span>' : lo ? '<span class="b low">Low</span>' : ''}${CAN.money ? ` <button class="sm" data-q="${s.id}">Edit</button>` : ''}</span></p><div class="bar"><i class="${lo ? 'w' : ''}" style="width:${pct}%"></i></div></div>`;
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
    RO = s.docs.map((d) => ({ id: d.id, ...d.data(), at: d.data().at.toDate() })); applyBr();
  }, fail));
  if (CAN.see) unsubs.push(onSnapshot(query(col('expenses'), ...rng), (s) => {
    RS = s.docs.map((d) => ({ id: d.id, ...d.data(), at: d.data().at.toDate() })); applyBr();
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
const parseRecipe = (t) => { const out = []; for (const part of (t || '').split(',')) { const s = part.trim(); if (!s) continue; const m = s.match(/^(.+?)\s+(\d*\.?\d+)\s*[a-zA-Z]*$/); if (!m) return null; out.push({ name: m[1].trim(), qty: +m[2] }); } return out; };
const menuList = () => { $('#ml').innerHTML = MENU.length ? MENU.map((m) => `<div class="ml"><span>${esc(m.name)} <b>${N(m.price)}</b>${m.recipe && m.recipe.length ? ` <small class="foot">· ${m.recipe.length} ingredients</small>` : ''}${m.active === false ? ' <span class="b low">Hidden</span>' : ''}</span><span><button type="button" class="sm" data-e="${m.id}">Edit</button> <button type="button" class="sm" data-h="${m.id}">${m.active === false ? 'Show' : 'Hide'}</button></span></div>`).join('') : '<p class="foot">No dishes yet. Add your first one below.</p>'; };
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
$('#bs').addEventListener('click', () => { $('#f-s').reset(); $('#rfl').hidden = true; $('#cf').textContent = ''; tp(); if (BSEL !== 'all') $('#f-s').b.value = BSEL; $('#its').innerHTML = ''; grid(); if (!live().length) rows(); $('#tt').textContent = N(0); $('#e-s').textContent = ''; dlg('#d-s').showModal(); });
$('#bx').addEventListener('click', () => { $('#f-x').reset(); $('#stk').innerHTML = [...new Set(RK.map((s) => s.name))].map((n) => `<option value="${esc(n)}">`).join(''); $('#e-x').textContent = ''; dlg('#d-x').showModal(); });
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
  if (f.t === 'delivery' && !(f.ad || '').trim()) throw new Error('Enter the delivery address.');
  if (f.t === 'delivery' && f.m === 'unpaid') throw new Error('Delivery orders must be paid first. Choose how the customer paid.');
  const br = f.b || BRANCHES[0], bt = writeBatch(db), ref = doc(col('orders')), need = {}, ded = [], paid = !['unpaid', 'transfer_pending'].includes(f.m), pend = f.m === 'transfer_pending';
  items.forEach((i) => { const m = MENU.find((x) => x.name === i.name); ((m && m.recipe) || []).forEach((r) => { const k = r.name.toLowerCase(); need[k] = (need[k] || 0) + r.qty * i.qty; }); });
  Object.entries(need).forEach(([k, q]) => {
    const s = RK.find((x) => nb(x.branch) === br && x.name.trim().toLowerCase() === k), qq = Math.round(q * 1000) / 1000;
    if (s) { ded.push({ s: s.id, q: qq }); bt.update(doc(col('stock'), s.id), { qty: increment(-qq) }); }
  });
  const tot = items.reduce((t, x) => t + x.qty * x.price, 0), ph = (f.ph || '').replace(/\D/g, '').slice(-10), ck = ph.length >= 7 ? ph : '';
  if (ck) {
    const cu = { phone: ck, phoneRaw: f.ph.trim(), orders: increment(1), spent: increment(tot), last: serverTimestamp() };
    if (f.c.trim()) cu.name = f.c.trim();
    if ((f.ad || '').trim()) cu.address = f.ad.trim();
    bt.set(doc(col('customers'), ck), cu, { merge: true });
  }
  bt.set(ref, { ck,
    no: 'S' + Date.now().toString(36).slice(-5).toUpperCase(), customer: f.c.trim(), phone: (f.ph || '').trim(), address: (f.ad || '').trim(), type: f.t, items, total: items.reduce((t, x) => t + x.qty * x.price, 0),
    pay: paid ? 'paid' : pend ? 'pending' : 'unpaid', method: paid ? f.m : pend ? 'Transfer' : '', ref: paid || pend ? (f.rf || '').trim() : '', ded, restored: false,
    status: paid ? (f.t === 'delivery' ? 'prep' : 'done') : 'pending', branch: br, by: ME.uid, at: serverTimestamp()
  });
  await bt.commit();
});
save('#f-x', '#e-x', async (f) => {
  const a = Math.round(+f.a); if (!(a > 0)) throw new Error('Enter a valid amount.');
  const bt = writeBatch(db), q = +f.sq;
  bt.set(doc(col('expenses')), { kind: f.k, supplier: f.s.trim(), item: f.i.trim(), amount: a, branch: f.b || BRANCHES[0], by: ME.uid, at: serverTimestamp() });
  const nm = (f.si || '').trim();
  if (nm && !(q > 0)) throw new Error('Enter the quantity bought to add it to stock.');
  if (nm) {
    const sb = f.b || BRANCHES[0], s = RK.find((x) => nb(x.branch) === sb && x.name.trim().toLowerCase() === nm.toLowerCase());
    if (s) bt.update(doc(col('stock'), s.id), { qty: increment(q) });
    else bt.set(doc(col('stock')), { name: nm, unit: f.su, qty: q, reorder: +f.sr || 0, branch: sb });
  }
  await bt.commit();
});
save('#f-k', '#e-k', async (f) => {
  await addDoc(col('stock'), { name: f.n.trim(), unit: f.u, qty: +f.q, reorder: +f.r, par: +f.pr || 0, branch: f.b || BRANCHES[0] });
});

function setPaid(o, method, ref) {
  const upd = { pay: 'paid', method, ref };
  if (o.status === 'pending') upd.status = o.type === 'delivery' ? 'prep' : 'done';
  else if (o.status === 'prep' && o.type !== 'delivery') upd.status = 'done';
  return updateDoc(doc(col('orders'), o.id), upd).catch(() => toast('Not allowed for your role.'));
}
async function setStatus(id, st) {
  const o = RO.find((x) => x.id === id); if (!o) return;
  const bt = writeBatch(db), ded = o.ded || [], was = o.status === 'cancel', upd = { status: st };
  if (st === 'done') upd.doneAt = serverTimestamp();
  if (o.ck && st === 'cancel' && !was) bt.set(doc(col('customers'), o.ck), { orders: increment(-1), spent: increment(-o.total) }, { merge: true });
  if (o.ck && st !== 'cancel' && was) bt.set(doc(col('customers'), o.ck), { orders: increment(1), spent: increment(o.total) }, { merge: true });
  if (ded.length && st === 'cancel' && !was) { ded.forEach((d) => bt.update(doc(col('stock'), d.s), { qty: increment(d.q) })); upd.restored = true; }
  if (ded.length && st !== 'cancel' && was && o.restored) { ded.forEach((d) => bt.update(doc(col('stock'), d.s), { qty: increment(-d.q) })); upd.restored = false; }
  bt.update(doc(col('orders'), id), upd);
  try { await bt.commit(); } catch (e) { console.error(e); toast('Not allowed for your role.'); }
}
$('#ot').addEventListener('change', (e) => { const id = e.target.dataset.st; if (id) setStatus(id, e.target.value); });
$('#ot').addEventListener('click', (e) => {
  const rc = e.target.dataset.rc;
  if (rc) { const o = RO.find((x) => x.id === rc); if (o) { rcpt(o); dlg('#d-c').showModal(); } return; }
  const cf = e.target.dataset.cf;
  if (cf) { const c = RO.find((x) => x.id === cf); if (c && confirm('Has the transfer of ' + N(c.total) + ' been received in your account?')) setPaid(c, 'Transfer', c.ref || ''); return; }
  const o = RO.find((x) => x.id === e.target.dataset.pay); if (!o) return;
  const m = prompt('Paid by? Cash, Transfer, POS or Card', 'Cash'); if (!m) return;
  const k = ['Cash', 'Transfer', 'POS', 'Card'].find((x) => x.toLowerCase() === m.trim().toLowerCase()) || m.trim().slice(0, 12);
  const rf = k === 'Cash' ? '' : (prompt('Reference (optional): transfer ref, or last 4 digits of card', '') || '').trim().slice(0, 40);
  setPaid(o, k, rf);
});
$('#sk').addEventListener('click', (e) => {
  const s = STOCK.find((x) => x.id === e.target.dataset.q); if (!s) return;
  const F = $('#f-e'); F.i.value = s.id; F.q.value = Math.round(s.qty * 100) / 100; F.r.value = s.reorder; F.pr.value = s.par || '';
  $('#e-t2').textContent = s.name + ' (' + s.unit + ')'; $('#e-e').textContent = ''; dlg('#d-e').showModal();
});
$('#f-e').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
  try { await updateDoc(doc(col('stock'), f.i), { qty: +f.q, reorder: +f.r, par: +f.pr || 0 }); e.target.closest('dialog').close(); toast('Saved'); }
  catch (x) { console.error(x); $('#e-e').textContent = 'Could not save. Try again.'; }
});

const endEdit = () => { const F = $('#f-m'); F.reset(); F.i.value = ''; $('#sv-m').textContent = 'Save dish'; };
$('#bm').addEventListener('click', (e) => { e.preventDefault(); endEdit(); $('#e-m').textContent = ''; menuList(); sd.classList.remove('open'); dlg('#d-m').showModal(); });
$('#ml').addEventListener('click', (e) => {
  const t = e.target, F = $('#f-m');
  if (t.dataset.e) { const m = MENU.find((x) => x.id === t.dataset.e); F.i.value = m.id; $('#sv-m').textContent = 'Update dish'; F.n.value = m.name; F.r.value = (m.recipe || []).map((r) => r.name + ' ' + r.qty).join(', '); F.p.value = m.price; F.n.focus(); }
  if (t.dataset.h) { const m = MENU.find((x) => x.id === t.dataset.h); updateDoc(doc(col('menu'), m.id), { active: m.active === false }).catch(() => toast('Not allowed for your role.')); }
});
$('#f-m').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), p = Math.round(+f.p);
  if (!f.n.trim() || !(p > 0)) { $('#e-m').textContent = 'Enter a dish name and a price above ₦0.'; return; }
  try {
    const rec = parseRecipe(f.r); if (!rec) { $('#e-m').textContent = 'Write ingredients like: Rice 0.3, Chicken 0.2'; return; }
    const d = { name: f.n.trim(), price: p, recipe: rec };
    if (f.i) await updateDoc(doc(col('menu'), f.i), d); else await addDoc(col('menu'), { ...d, active: true, branch: 'main' });
    endEdit(); $('#e-m').textContent = ''; toast('Saved');
  } catch (x) { console.error(x); $('#e-m').textContent = 'Could not save. Try again.'; }
});

let STAFF = [];
const ROLES = { viewer: 'Viewer', manager: 'Manager', cashier: 'Cashier', waiter: 'Waiter', kitchen: 'Kitchen', rider: 'Rider' };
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


// Branches, settings and reports.
const nb = (b) => (!b || b === 'main') ? BRANCHES[0] : b;
const brOK = (o) => BSEL === 'all' || nb(o.branch) === BSEL;
const applyBr = () => { if ($('#d-d').open) dlv(); if ($('#d-o').open) olist(); ORDERS = RO.filter(brOK); SPEND = RS.filter(brOK); STOCK = RK.filter(brOK); kp(); body(); };
const applySettings = () => {
  CUR = REST.currency || '₦';
  const L = (REST.branches && REST.branches.length ? REST.branches : ['Main branch']).map((b) => typeof b === 'string' ? { name: b, location: '' } : b);
  BRANCHES = L.map((b) => b.name); BRLOC = Object.fromEntries(L.map((b) => [b.name, b.location || '']));
  $('#bn').textContent = REST.name || 'Restaurant'; document.title = 'Dashboard | ' + (REST.name || 'Restaurant');
  const o = BRANCHES.map((b) => `<option>${esc(b)}</option>`).join('');
  if (BSEL !== 'all' && !BRANCHES.includes(BSEL)) BSEL = 'all';
  $('#bsel').innerHTML = '<option value="all">All branches</option>' + o; $('#bsel').value = BSEL; $('#bsel').hidden = BRANCHES.length < 2;
  document.querySelectorAll('select[name=b]').forEach((s) => { s.innerHTML = o; s.closest('label').hidden = BRANCHES.length < 2; });
  applyBr(); grid(); menuList();
};
$('#bsel').addEventListener('change', (e) => { BSEL = e.target.value; applyBr(); });
const brRow = (n = '', l = '', old = false) => {
  const d = document.createElement('div'); d.className = 'r2';
  d.innerHTML = '<input placeholder="Branch name" maxlength="40" aria-label="Branch name"><input placeholder="Location, e.g. Rumuola, Port Harcourt" maxlength="80" aria-label="Location">' + (old ? '<span></span>' : '<button type="button" class="rm" aria-label="Remove branch">✕</button>');
  const i = d.querySelectorAll('input'); i[0].value = n; i[1].value = l; i[0].readOnly = old; $('#brs').append(d);
};
$('#ab').addEventListener('click', () => brRow());
$('#brs').addEventListener('click', (e) => { const b = e.target.closest('.rm'); if (b) b.parentElement.remove(); });
$('#bz').addEventListener('click', (e) => { e.preventDefault(); const F = $('#f-r'); F.n.value = REST.name || ''; F.c.value = CUR; $('#brs').innerHTML = ''; BRANCHES.forEach((b) => brRow(b, BRLOC[b], true)); $('#e-r').textContent = ''; sd.classList.remove('open'); dlg('#d-r').showModal(); });
$('#f-r').addEventListener('submit', async (e) => {
  e.preventDefault(); const F = e.target, seen = new Set();
  const br = [...$('#brs').children].map((r) => { const i = r.querySelectorAll('input'); return { name: i[0].value.trim(), location: i[1].value.trim() }; }).filter((r) => r.name && !seen.has(r.name) && seen.add(r.name));
  if (!F.n.value.trim() || !F.c.value.trim() || !br.length) { $('#e-r').textContent = 'Enter a name, a currency symbol and at least one branch.'; return; }
  try { await updateDoc(doc(db, 'restaurants', RID), { name: F.n.value.trim(), currency: F.c.value.trim(), branches: br }); F.closest('dialog').close(); toast('Settings saved'); }
  catch (x) { console.error(x); $('#e-r').textContent = 'Could not save. Check that the new rules are published.'; }
});

const grp = (arr, kf, vf) => { const m = {}; arr.forEach((x) => { const k = kf(x); m[k] = (m[k] || 0) + vf(x); }); return Object.entries(m); };
const lst = (rows, fv, max = 8) => { const R = rows.slice(0, max), t = Math.max(1, ...R.map((r) => r[1])); return R.length ? R.map(([k, v]) => `<div><p><span>${esc(k)}</span><b>${fv(v)}</b></p><div class="bar"><i style="width:${Math.round(v / t * 100)}%"></i></div></div>`).join('') : '<p class="foot">Nothing recorded in this period.</p>'; };
const top = (rows) => rows.sort((a, b) => b[1] - a[1]);
function rpt() {
  const O = ORDERS.filter((o) => o.status !== 'cancel'), s = O.reduce((t, o) => t + o.total, 0), n = O.length;
  const paid = O.filter((o) => o.pay === 'paid').reduce((t, o) => t + o.total, 0), mo = SPEND.reduce((t, x) => t + x.amount, 0);
  const it = []; O.forEach((o) => (o.items || []).forEach((i) => it.push(i)));
  const day = (o) => o.at.getFullYear() + '-' + String(o.at.getMonth() + 1).padStart(2, '0') + '-' + String(o.at.getDate()).padStart(2, '0');
  const days = grp(O, day, (o) => o.total).sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-31).map(([k, v]) => [new Date(k + 'T12:00').toLocaleDateString('en-NG', { day: 'numeric', month: 'short' }), v]);
  const sec = (t, h) => `<section class="card"><h2>${t}</h2><div class="st">${h}</div></section>`, M = (v) => N(v);
  const bs = (b) => {
    const O2 = RO.filter((o) => nb(o.branch) === b && o.status !== 'cancel'), X2 = RS.filter((x) => nb(x.branch) === b), s2 = O2.reduce((t, o) => t + o.total, 0), m2 = X2.reduce((t, x) => t + x.amount, 0), it2 = [];
    O2.forEach((o) => (o.items || []).forEach((i) => it2.push(i)));
    return { b, O: O2, X: X2, it: it2, s: s2, mo: m2, n: O2.length, p: s2 - m2, unp: O2.filter((o) => o.pay === 'unpaid').reduce((t, o) => t + o.total, 0) };
  };
  let brHtml = '';
  if (BRANCHES.length > 1 && BSEL === 'all') {
    const S = BRANCHES.map(bs).sort((a, b) => b.s - a.s), T = Math.max(1, S.reduce((t, x) => t + x.s, 0));
    const fl = (x, i) => x.p < 0 ? '<span class="b low">Losing money</span>' : i === 0 && x.s > 0 ? '<span class="b ok">Top performer</span>' : i === S.length - 1 && x.s < S[0].s ? '<span class="b out">Weakest sales</span>' : '';
    const loc = (b) => BRLOC[b] ? `<br><small class="foot">${esc(BRLOC[b])}</small>` : '';
    brHtml = `<section class="card" style="margin-bottom:1rem"><h2>All branches: who is doing well</h2><div class="tw"><table><thead><tr><th>Branch</th><th>Sales</th><th>Orders</th><th>Money out</th><th>Profit</th><th>Share</th><th></th></tr></thead><tbody>${S.map((x, i) => `<tr><td><b>${esc(x.b)}</b>${loc(x.b)}</td><td>${N(x.s)}</td><td>${x.n}</td><td>${N(x.mo)}</td><td>${N(x.p)}</td><td>${Math.round(x.s / T * 100)}%</td><td>${fl(x, i)}</td></tr>`).join('')}</tbody></table></div></section>`
      + S.map((x) => `<details class="card" style="margin-bottom:.8rem"><summary><b>${esc(x.b)}</b>${BRLOC[x.b] ? ' · ' + esc(BRLOC[x.b]) : ''} · ${N(x.s)} sales</summary><div class="kpis" style="margin:.8rem 0">${row('Sales', N(x.s), x.n + ' orders')}${row('Average order', N(x.n ? Math.round(x.s / x.n) : 0), 'Unpaid ' + N(x.unp))}${row('Money out', N(x.mo), 'Profit ' + N(x.p))}</div><div class="st"><b>Best sellers</b>${lst(top(grp(x.it, (i) => i.name, (i) => i.qty)), (v) => v + ' sold', 3)}<b>Biggest spending</b>${lst(top(grp(x.X, (y) => y.supplier || y.item, (y) => y.amount)), M, 3)}</div></details>`).join('');
  }
  $('#rp').innerHTML = `<h2>Sales report</h2><p class="foot">${esc($('#drl').textContent)}${BSEL !== 'all' ? ' · ' + esc(BSEL) + (BRLOC[BSEL] ? ' (' + esc(BRLOC[BSEL]) + ')' : '') : ''}</p>
  <div class="kpis" style="margin:.8rem 0">${row('Sales', N(s), n + ' orders')}${row('Average order', N(n ? Math.round(s / n) : 0), 'per order')}${row('Paid', N(paid), 'Unpaid ' + N(s - paid))}${CAN.see ? row('Money out', N(mo), 'Profit ' + N(s - mo)) : ''}</div>
  ${brHtml}<div class="rg">${sec('Best sellers (plates sold)', lst(top(grp(it, (i) => i.name, (i) => i.qty)), (v) => v + ' sold'))}
  ${sec('Best sellers (money made)', lst(top(grp(it, (i) => i.name, (i) => i.qty * i.price)), M))}
  ${sec('Sales by day', lst(days, M, 31))}
  ${sec('Sales by order type', lst(top(grp(O, (o) => o.type, (o) => o.total)), M))}
  ${sec('Payments by method', lst(top(grp(O.filter((o) => o.pay === 'paid'), (o) => o.method || 'Other', (o) => o.total)), M))}
  ${CAN.see ? sec('Spending by supplier', lst(top(grp(SPEND, (x) => x.supplier || x.item, (x) => x.amount)), M)) : ''}
  ${CAN.see ? sec('Purchases and expenses', lst(top(grp(SPEND, (x) => x.kind === 'purchase' ? 'Supplier purchases' : 'Other expenses', (x) => x.amount)), M)) : ''}</div>
  ${CAN.see ? '<p style="margin-top:.8rem"><button class="btn o" id="xm" type="button" style="width:auto">Export money out (CSV)</button></p>' : ''}<p class="foot">Based on the date range chosen at the top of the dashboard. Cancelled orders are left out.</p>`;
}
$('#br').addEventListener('click', (e) => { e.preventDefault(); rpt(); sd.classList.remove('open'); dlg('#d-p').showModal(); });
$('#pb').addEventListener('click', () => window.print());


const rcpt = (o) => {
  const b = nb(o.branch), L = BRLOC[b] ? ' · ' + esc(BRLOC[b]) : '';
  $('#rc').innerHTML = `<h2 style="text-align:center">${esc(REST.name || 'Restaurant')}</h2><p class="foot" style="text-align:center">${esc(b)}${L}</p>
  <p style="margin:.8rem 0">Receipt <b>${esc(o.no)}</b><br>${o.at.toLocaleString('en-NG')}<br>Customer: ${esc(o.customer || 'Walk-in')} · ${esc(o.type)}</p>
  <div class="tw"><table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>${(o.items || []).map((i) => `<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${N(i.price)}</td><td>${N(i.qty * i.price)}</td></tr>`).join('')}</tbody></table></div>
  <div class="tot">${N(o.total)}</div>
  <p style="margin-top:.6rem">${o.pay === 'paid' ? `<b>PAID</b> · ${esc(o.method)}${o.ref ? ' · Ref ' + esc(o.ref) : ''}` : o.pay === 'pending' ? '<b>PAYMENT PENDING</b> · waiting for the transfer to be confirmed' : '<b>NOT PAID YET</b>'}</p>
  <p class="foot" style="margin-top:.6rem">Thank you for your order.</p>`;
};
$('#pc').addEventListener('click', () => window.print());
$('#pm2').addEventListener('change', (e) => { const need = !['Cash', 'unpaid'].includes(e.target.value); $('#rfl').hidden = !need; });

const tp = () => { const t = $('#f-s').t.value; $('#dl-ad').hidden = t !== 'delivery';
  const del = t === 'delivery', u = $('#pm2').querySelector('option[value=unpaid]'); u.hidden = del; u.disabled = del;
  if (del && $('#pm2').value === 'unpaid') { $('#pm2').value = 'Cash'; $('#rfl').hidden = true; } };
$('#f-s').t.addEventListener('change', tp);
const dlv = () => {
  const fin = (o) => ['done', 'cancel'].includes(o.status) ? 1 : 0, rider = ME.role === 'rider';
  const L = RO.filter((o) => o.type === 'delivery' && brOK(o) && (!rider || o.rider === ME.uid)).sort((a, b) => fin(a) - fin(b) || b.at - a.at);
  const rd = STAFF.filter((s) => s.role === 'rider' && s.active !== false), dis = CAN.edit ? '' : ' disabled';
  const act = (o) => o.status === 'done' ? '<span class="b done">Delivered</span>' : o.status === 'cancel' ? '<span class="b cancel">Cancelled</span>'
    : o.status === 'out' ? `<button class="btn" style="width:auto" data-dd="${o.id}">Mark delivered</button>` : `<button class="btn o" style="width:auto" data-go="${o.id}">Start delivery</button>`;
  $('#dl').innerHTML = '<h2>Deliveries</h2><p class="foot">' + esc($('#drl').textContent) + ' · open deliveries first</p>' + (L.length ? L.map((o) => `<div class="card" style="margin-top:.7rem">
    <p><b>${esc(o.no)}</b> · ${esc(o.customer || 'Customer')} · <b>${N(o.total)}</b></p>
    <p class="foot">${o.phone ? `<a href="tel:${esc(o.phone)}">${esc(o.phone)}</a> · ` : ''}${esc(o.address || 'No address')}</p>
    <p class="foot">${o.pay === 'paid' ? '<b>Payment received</b> · ' + esc(o.method) : o.pay === 'pending' ? '<b>Waiting for the transfer to be confirmed</b>' : '<b>NOT PAID: do not send out until payment is confirmed</b>'}${o.riderName ? ' · Rider: ' + esc(o.riderName) : ''}</p>
    <div class="dacts" style="margin-top:.5rem;flex-wrap:wrap;align-items:center">${rider ? '' : `<select data-rd="${o.id}" aria-label="Rider"${dis}><option value="">No rider yet</option>${rd.map((r) => `<option value="${r.id}"${r.id === o.rider ? ' selected' : ''}>${esc(r.name || r.email)}</option>`).join('')}${o.rider && !rd.some((r) => r.id === o.rider) ? `<option value="${esc(o.rider)}" selected>${esc(o.riderName || 'Rider')}</option>` : ''}</select>
    <select data-ds="${o.id}" aria-label="Status"${dis}>${STS.map((s) => `<option value="${s[0]}"${s[0] === o.status ? ' selected' : ''}>${s[1]}</option>`).join('')}</select>`}${act(o)}</div></div>`).join('') : '<p class="foot" style="margin-top:.8rem">No deliveries to show in this period.</p>');
};
$('#dl').addEventListener('click', (e) => {
  const t = e.target, go = t.dataset.go, dd = t.dataset.dd;
  if (go) { const o = RO.find((x) => x.id === go); if (o && o.pay !== 'paid') return toast('This order is not paid yet.'); setStatus(go, 'out'); }
  if (dd) setStatus(dd, 'done');
});
$('#dl').addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.ds) setStatus(t.dataset.ds, t.value);
  if (t.dataset.rd) { const r = STAFF.find((s) => s.id === t.value); updateDoc(doc(col('orders'), t.dataset.rd), { rider: t.value, riderName: r ? (r.name || r.email) : '' }).catch(() => toast('Not allowed for your role.')); }
});
$('#bd').addEventListener('click', (e) => { e.preventDefault(); dlv(); sd.classList.remove('open'); dlg('#d-d').showModal(); });

const rlist = () => {
  const L = STOCK.filter((s) => s.qty <= s.reorder).sort((a, b) => a.qty - b.qty), q = (n) => Math.round(n * 100) / 100;
  $('#rll').innerHTML = '<h2>Restock list</h2><p class="foot">' + esc(BSEL === 'all' ? 'All branches' : BSEL) + ' · ' + new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) + '</p>'
    + (L.length ? `<div class="tw"><table><thead><tr><th>Item</th><th>Branch</th><th>In store</th><th>Alert level</th><th>Buy about</th></tr></thead><tbody>${L.map((s) => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(nb(s.branch))}</td><td>${q(s.qty)} ${esc(s.unit)}</td><td>${q(s.reorder)} ${esc(s.unit)}</td><td>${s.par ? q(Math.max(0, s.par - s.qty)) + ' ' + esc(s.unit) : '<small class="foot">set a full amount</small>'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="foot" style="margin-top:.8rem">Nothing is low right now.</p>');
};
$('#rl').addEventListener('click', () => { rlist(); dlg('#d-l').showModal(); });
$('#rlp').addEventListener('click', () => window.print());

let CUST = [];
const wa = (p) => { const d = String(p || '').replace(/\D/g, ''); return 'https://wa.me/' + (d.startsWith('0') ? '234' + d.slice(1) : d.length === 10 ? '234' + d : d); };
const cuList = () => {
  const qy = $('#cs').value.trim().toLowerCase(), qd = qy.replace(/\D/g, '');
  const L = CUST.filter((c) => !qy || (c.name || '').toLowerCase().includes(qy) || (qd && (c.phone || '').includes(qd))).sort((a, b) => (b.spent || 0) - (a.spent || 0));
  const reg = CUST.filter((c) => (c.orders || 0) >= 5).length;
  $('#cl').innerHTML = `<p class="foot">${CUST.length} customers · ${reg} regulars (5+ orders)</p>` + (L.length ? L.map((c) => {
    const ph = c.phoneRaw || c.phone, last = c.last && c.last.toDate ? c.last.toDate().toLocaleDateString('en-NG', { day: 'numeric', month: 'short' }) : '';
    return `<div class="ml"><span><b>${esc(c.name || 'No name')}</b> ${(c.orders || 0) >= 5 ? '<span class="b ok">Regular</span>' : ''}<br><small class="foot"><a href="tel:${esc(ph)}">${esc(ph)}</a> · <a href="${esc(wa(ph))}" target="_blank" rel="noopener">WhatsApp</a></small>${c.address ? `<br><small class="foot">${esc(c.address)}</small>` : ''}</span><span style="text-align:right"><b>${N(c.spent || 0)}</b><br><small class="foot">${c.orders || 0} orders${last ? ' · last ' + last : ''}</small></span></div>`;
  }).join('') : (CUST.length ? '<p class="foot" style="margin-top:.8rem">No customer matches that search.</p>' : '<p class="foot" style="margin-top:.8rem">No customers yet. Add a phone number when you record a sale and the customer is saved automatically.</p>'));
};
$('#bc').addEventListener('click', (e) => { e.preventDefault(); $('#cs').value = ''; cuList(); sd.classList.remove('open'); dlg('#d-u').showModal(); });
$('#cs').addEventListener('input', cuList);
$('#f-s').ph.addEventListener('input', (e) => {
  const k = e.target.value.replace(/\D/g, '').slice(-10), c = k.length >= 7 && CUST.find((x) => x.id === k), F = $('#f-s');
  $('#cf').textContent = c ? 'Returning customer: ' + (c.orders || 0) + ' orders so far.' : '';
  if (c) { if (!F.c.value.trim() && c.name) F.c.value = c.name; if (!F.ad.value.trim() && c.address) F.ad.value = c.address; }
});

let RV = [];
const RVS = [['booked', 'Booked'], ['seated', 'Seated'], ['done', 'Completed'], ['noshow', 'No-show'], ['cancel', 'Cancelled']];
const rvList = () => {
  const L = RV.filter(brOK), now = Date.now(), dk = (d) => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(), t0 = dk(new Date()), t1 = dk(new Date(now + 864e5));
  let h = '<h2>Reservations</h2><p class="foot">' + L.filter((r) => r.status === 'booked').length + ' booked · today and upcoming</p>', last = '';
  L.forEach((r) => {
    const k = dk(r.at);
    if (k !== last) { last = k; h += `<h3 style="margin-top:1rem">${k === t0 ? 'Today' : k === t1 ? 'Tomorrow' : r.at.toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'short' })}</h3>`; }
    const tm = r.at.toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' }), late = r.status === 'booked' && r.at.getTime() < now - 15 * 60000;
    const msg = encodeURIComponent(`Hello ${r.name}, this is ${REST.name || 'the restaurant'} confirming your table for ${r.guests} on ${r.at.toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'short' })} at ${tm}. See you then!`);
    h += `<div class="card" style="margin-top:.5rem"><p><b>${tm}</b> · ${esc(r.name)} · ${r.guests} guests ${late ? '<span class="b low">Overdue</span>' : ''}</p>
      <p class="foot">${r.phone ? `<a href="tel:${esc(r.phone)}">${esc(r.phone)}</a> · ` : ''}${esc(nb(r.branch))}${r.note ? ' · ' + esc(r.note) : ''}</p>
      <div class="dacts" style="margin-top:.5rem;align-items:center;flex-wrap:wrap"><select data-vs="${r.id}" aria-label="Status"${CAN.sell ? '' : ' disabled'}>${RVS.map((s) => `<option value="${s[0]}"${s[0] === r.status ? ' selected' : ''}>${s[1]}</option>`).join('')}</select>${r.phone && r.status === 'booked' ? `<a class="btn o" style="width:auto;display:inline-block;text-decoration:none" target="_blank" rel="noopener" href="${esc(wa(r.phone))}?text=${msg}">WhatsApp reminder</a>` : ''}</div></div>`;
  });
  $('#rv').innerHTML = h + (L.length ? '' : '<p class="foot" style="margin-top:.8rem">No upcoming reservations. Tap “New reservation” to add one.</p>');
};
$('#bv').addEventListener('click', (e) => { e.preventDefault(); rvList(); sd.classList.remove('open'); dlg('#d-v').showModal(); });
$('#nv').addEventListener('click', () => { const F = $('#f-v'), d = new Date(); F.reset(); F.d.value = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); $('#e-v').textContent = ''; dlg('#d-v2').showModal(); });
$('#rv').addEventListener('change', (e) => { const id = e.target.dataset.vs; if (id) updateDoc(doc(col('reservations'), id), { status: e.target.value }).catch(() => toast('Not allowed for your role.')); });
save('#f-v', '#e-v', async (f) => {
  const at = new Date(f.d + 'T' + f.t), g = Math.round(+f.g);
  if (isNaN(at)) throw new Error('Choose a valid date and time.');
  if (at.getTime() < Date.now() - 15 * 60000) throw new Error('That time has already passed.');
  if (!(g >= 1)) throw new Error('Enter the number of guests.');
  await addDoc(col('reservations'), { name: f.n.trim(), phone: f.ph.trim(), guests: g, at: Timestamp.fromDate(at), note: f.nt.trim(), status: 'booked', branch: f.b || BRANCHES[0], by: ME.uid, created: serverTimestamp() });
});
$('#side').addEventListener('click', (e) => { if (e.target.closest('a[href^="#sec"]')) sd.classList.remove('open'); });

// Orders list, search and spreadsheet export.
const csv = (rows, name) => {
  const q = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const rangeTag = () => iso(cur[0]) + '_to_' + iso(cur[1]);
const olistData = () => {
  const q = $('#os').value.trim().toLowerCase(), qd = q.replace(/\D/g, ''), st = $('#o-st').value, pm = $('#o-pm').value, ty = $('#o-ty').value;
  return ORDERS.filter((o) => (!q || (o.no || '').toLowerCase().includes(q) || (o.customer || '').toLowerCase().includes(q) || (qd && (o.phone || '').replace(/\D/g, '').includes(qd)))
    && (!st || o.status === st) && (!pm || o.pay === pm) && (!ty || o.type === ty));
};
function olist() {
  const L = olistData(), sales = L.filter((o) => o.status !== 'cancel').reduce((t, o) => t + o.total, 0);
  $('#ocnt').textContent = $('#drl').textContent + (BSEL !== 'all' ? ' · ' + BSEL : '') + ' · ' + L.length + ' orders · ' + N(sales) + ' sales (cancelled left out)';
  const pb = (o) => o.pay === 'paid' ? `<span class="b paid">Paid · ${esc(o.method)}</span>` : o.pay === 'pending' ? '<span class="b pending">Awaiting transfer</span>' : '<span class="b unpaid">Not paid</span>';
  $('#ol').innerHTML = L.length ? L.map((o) => `<tr><td><b>${esc(o.no)}</b><br><small class="foot">${o.at.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })} ${hm(o.at)}</small></td><td>${esc(o.customer || 'Walk-in')}${o.phone ? `<br><small class="foot">${esc(o.phone)}</small>` : ''}</td><td>${esc(o.type)}</td><td>${N(o.total)}</td><td>${pb(o)}</td><td><span class="b ${o.status}">${esc(ST[o.status] || o.status)}</span></td><td><button class="sm" data-r2="${o.id}">Receipt</button></td></tr>`).join('')
    : '<tr><td colspan="7"><p class="foot">No orders match. Change the search or the date range at the top of the dashboard.</p></td></tr>';
}
const openOrders = (e) => { if (e && e.preventDefault) e.preventDefault(); sd.classList.remove('open'); olist(); dlg('#d-o').showModal(); };
$('#bo').addEventListener('click', openOrders); $('#bo2').addEventListener('click', openOrders);
['#os', '#o-st', '#o-pm', '#o-ty'].forEach((s) => $(s).addEventListener('input', olist));
$('#ol').addEventListener('click', (e) => { const o = RO.find((x) => x.id === e.target.dataset.r2); if (o) { rcpt(o); dlg('#d-c').showModal(); } });
$('#oe').addEventListener('click', () => {
  const rows = [['Order', 'Date', 'Time', 'Branch', 'Customer', 'Phone', 'Type', 'Items', 'Total', 'Payment', 'Method', 'Reference', 'Status']];
  olistData().forEach((o) => rows.push([o.no, iso(o.at), hm(o.at), nb(o.branch), o.customer || '', o.phone || '', o.type, (o.items || []).map((i) => i.name + ' x' + i.qty).join('; '), o.total, o.pay === 'paid' ? 'Paid' : o.pay === 'pending' ? 'Awaiting transfer' : 'Not paid', o.method || '', o.ref || '', ST[o.status] || o.status]));
  csv(rows, 'orders_' + rangeTag() + '.csv');
});
$('#rp').addEventListener('click', (e) => {
  if (e.target.id !== 'xm') return;
  const rows = [['Date', 'Branch', 'Kind', 'Supplier or payee', 'What for', 'Amount']];
  SPEND.forEach((x) => rows.push([iso(x.at), nb(x.branch), x.kind === 'purchase' ? 'Supplier purchase' : 'Other expense', x.supplier || '', x.item || '', x.amount]));
  csv(rows, 'money-out_' + rangeTag() + '.csv');
});

// Install on a phone or tablet.
let ipr = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ipr = e; if (!standalone) $('#inst').hidden = false; });
if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) $('#inst').hidden = false;
$('#inst').addEventListener('click', async () => { if (ipr) { ipr.prompt(); ipr = null; $('#inst').hidden = true; } else alert('On iPhone or iPad: tap the Share button, then “Add to Home Screen”.'); });
// Authentication, then check the owner has given this person access.
onAuthStateChanged(auth, async (u) => {
  if (!u) return go();
  let p;
  try { p = await getDoc(doc(db, 'users', u.uid)); } catch (e) { p = null; }
  if (p && !p.exists()) return location.replace('signup.html');   // signed in, but no restaurant yet
  if (!p || p.data().active === false) { await signOut(auth); return location.replace('login.html?denied=1'); }
  ME = { uid: u.uid, ...p.data() }; RID = ME.rid;
  const r = ME.role;
  CAN = { see: ['owner', 'manager', 'viewer'].includes(r), edit: r !== 'viewer', money: ['owner', 'manager'].includes(r), sell: ['owner', 'manager', 'cashier', 'waiter'].includes(r) };
  $('#bs').hidden = !CAN.sell; $('#nv').hidden = !CAN.sell;
  document.querySelectorAll('[data-mgr]').forEach((x) => x.hidden = !CAN.money);
  document.querySelectorAll('[data-see]').forEach((x) => x.hidden = !CAN.see);
  document.querySelectorAll('[data-own]').forEach((x) => x.hidden = r !== 'owner');
  document.body.classList.remove('auth-checking');
  $('#who').textContent = (u.email || u.displayName || 'Signed in') + ' · ' + r;
  $('#dt').textContent = new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  onSnapshot(col('stock'), (s) => { RK = s.docs.map((d) => ({ id: d.id, ...d.data() })); applyBr(); }, console.error);
  onSnapshot(col('menu'), (s) => { MENU = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((x, y) => x.name.localeCompare(y.name)); menuList(); grid(); }, console.error);
  if (['owner', 'manager'].includes(r)) onSnapshot(query(collection(db, 'users'), where('rid', '==', RID)), (s) => { STAFF = s.docs.map((d) => ({ id: d.id, ...d.data() })); staffList(); }, console.error);
  onSnapshot(doc(db, 'restaurants', RID), (d) => { REST = d.data() || {}; applySettings(); }, console.error);
  onSnapshot(query(col('reservations'), where('at', '>=', Timestamp.fromDate(new Date(TD.getFullYear(), TD.getMonth(), TD.getDate()))), orderBy('at'), limit(300)), (s) => { RV = s.docs.map((d) => ({ id: d.id, ...d.data(), at: d.data().at.toDate() })); if ($('#d-v').open) rvList(); body(); }, console.error);
  onSnapshot(col('customers'), (s) => { CUST = s.docs.map((d) => ({ id: d.id, ...d.data() })); if ($('#d-u').open) cuList(); }, console.error);
  sub();
});
