// Savoria Restaurant Management — all app logic in one file.
// Built by Janero Technologies Limited.
// Security is enforced by Firebase Authentication plus the Firestore rules in firestore.rules.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, updateProfile }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, getDoc, setDoc, updateDoc,
  onSnapshot, query, where, orderBy, limit, Timestamp, serverTimestamp, increment, writeBatch }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCaSQ8T5K3IBsuX1kxyuXWvm5t9E9FuG8Y",
  authDomain: "savoria-ops.firebaseapp.com",
  projectId: "savoria-ops",
  storageBucket: "savoria-ops.firebasestorage.app",
  messagingSenderId: "973253658772",
  appId: "1:973253658772:web:5f8bb9bb41c4bdf3038c81"
};
const fbApp = initializeApp(firebaseConfig);
const auth = getAuth(fbApp);
let db;
try { db = initializeFirestore(fbApp, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
catch (e) { db = getFirestore(fbApp); }

const SIG = "data:image/png;base64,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";

/* ---------- Small helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => { const n = parseFloat(String(v ?? "").replace(/,/g, "")); return isFinite(n) ? n : 0; };
const r2 = (n) => Math.round((+n || 0) * 100) / 100;
const sum = (a, f) => a.reduce((t, x) => t + (+f(x) || 0), 0);
const money = (n) => (n < 0 ? "−" : "") + (S.set?.currency || "₦") + Math.abs(Math.round(n || 0)).toLocaleString("en-NG");
const col = (n) => collection(db, n);
const opt = (v, l, sel) => `<option value="${esc(v)}"${sel ? " selected" : ""}>${esc(l ?? v)}</option>`;
const byName = () => S.me?.name || S.u?.email || "Staff";

/* ---------- Time: everything in West Africa Time ---------- */
const TZ = "Africa/Lagos";
const ymd = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const atYmd = (s) => new Date(s + "T00:00:00+01:00");
const addDays = (s, n) => { const d = atYmd(s); d.setUTCDate(d.getUTCDate() + n); return ymd(d); };
const hhmm = (d) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d).replace(":", "");
const fDate = (d) => d.toLocaleDateString("en-GB", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" });
const fTime = (d) => d.toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true });
const fDT = (d) => fDate(d) + ", " + fTime(d) + " WAT";
const fShort = (d) => d.toLocaleDateString("en-GB", { timeZone: TZ, day: "numeric", month: "short" }) + " " + fTime(d);
const toD = (t) => (t && t.toDate ? t.toDate() : t instanceof Date ? t : new Date());
const rows = (s) => s.docs.map((d) => { const x = d.data({ serverTimestamps: "estimate" }); return { id: d.id, ...x, at: toD(x.at) }; });

/* ---------- Fixed lists ---------- */
const PERMS = [
  ["dashboard", "See dashboard and daily totals"],
  ["sales", "Sell food and drinks (Sales screen)"],
  ["orders", "See all sales and reprint receipts"],
  ["void", "Cancel (void) a sale"],
  ["kitchen", "Kitchen: record cooking, move food to counter, write-offs"],
  ["inventory", "Inventory: add items and correct counts"],
  ["purchases", "Record purchases from suppliers"],
  ["expenses", "Record expenses"],
  ["receivables", "Collect money customers owe"],
  ["reports", "See reports and profit"],
  ["prices", "Change menu prices", "Recommended: owner only"]
];
const ROLES = [
  ["manager", "Manager", ["dashboard", "sales", "orders", "void", "kitchen", "inventory", "purchases", "expenses", "receivables", "reports"]],
  ["accountant", "Accountant", ["dashboard", "orders", "purchases", "expenses", "receivables", "reports"]],
  ["supervisor", "Supervisor", ["dashboard", "sales", "orders", "kitchen", "receivables"]],
  ["cashier", "Cashier", ["sales", "orders", "receivables"]],
  ["storekeeper", "Storekeeper", ["inventory", "purchases"]],
  ["kitchen", "Chef / Kitchen", ["kitchen"]],
  ["waiter", "Waiter", ["sales"]],
  ["viewer", "Viewer (read only)", ["dashboard", "orders", "reports"]],
  ["custom", "Custom", []]
];
const ROLE = Object.fromEntries(ROLES.map((r) => [r[0], r]));
const rank = (r) => { const i = ROLES.findIndex((x) => x[0] === r); return i < 0 ? 99 : i; };
const METHODS = [["cash", "Cash", ["cash"]], ["pos", "POS", ["pos"]], ["transfer", "Transfer", ["transfer"]], ["cash_pos", "Cash + POS", ["cash", "pos"]],
  ["cash_tr", "Cash + Transfer", ["cash", "transfer"]], ["pos_tr", "POS + Transfer", ["pos", "transfer"]], ["later", "Pay later (owed)", []]];
const PLAB = { cash: "Cash", pos: "POS", transfer: "Transfer" };
const CAT_ORDER = ["Rice", "Pasta", "Swallow & soups", "Proteins", "Sides & small chops", "Drinks"];
const INV_CATS = ["Food stuff", "Protein", "Vegetables", "Oil", "Spices & seasoning", "Drinks", "Packaging", "Gas & others"];
const UNITS = ["bag", "paint", "cup", "derica", "mudu", "piece", "kg", "litre", "jerrycan (25L)", "gallon", "carton", "pack", "crate", "bottle", "can", "tin", "sachet", "cube", "tuber", "bunch", "finger", "basket", "bundle", "tray", "bucket", "cylinder (12.5kg)", "wrap"];
const SELL_UNITS = ["plate", "piece", "portion", "wrap", "bowl", "cup", "bottle", "can", "pack", "fish", "platter", "glass"];
const CONTAINERS = ["cooler", "pot", "tray", "bucket", "basin", "flask"];
const EXP_CATS = ["Cooking gas", "Diesel / fuel", "Electricity", "Salaries & wages", "Rent", "Repairs & maintenance", "Transport & logistics", "Cleaning & toiletries", "Levies & taxes", "Bank & POS charges", "Other"];
const PAYVIA = ["Cash", "Transfer", "POS", "Credit (not yet paid)"];
const WO_REASONS = ["Spoilt / leftover thrown away", "Burnt or badly cooked", "Staff meal", "Complimentary (free to customer)", "Other"];

/* ---------- State ---------- */
const S = {
  u: null, me: null, set: undefined, menu: [], inv: [], staff: [], recv: [], logs: [],
  orders: [], cols: [], prod: [], trf: [], wo: [], pur: [], exp: [], adj: [],
  cart: new Map(), cat: "All", q: "", page: "", rkey: "today", rfrom: "", rto: "",
  subs: [], rsubs: [], gsubs: false, started: false, built: new Set(), adminTab: "", staffDirty: false
};
let OWNER = false, CAN = {};
const can = (p) => OWNER || CAN[p] === true;

/* ---------- Toasts, saving and errors ---------- */
function toast(t, bad) {
  const e = document.createElement("div"); e.className = "toast" + (bad ? " bad" : ""); e.setAttribute("role", "status"); e.textContent = t;
  document.body.append(e); setTimeout(() => e.remove(), bad ? 6000 : 3000);
}
const errMsg = (e) => e?.code === "permission-denied" ? "Not allowed. Your role does not include this action." :
  e?.code === "unavailable" ? "No internet connection." : (e?.message || "Something went wrong. Try again.");
function commit(bt) {
  return new Promise((res, rej) => {
    let done = false;
    const t = setTimeout(() => { if (!done) { done = true; toast("No internet right now. Saved on this device; it will sync when the connection returns."); res("queued"); } }, navigator.onLine ? 7000 : 300);
    bt.commit().then(() => { if (!done) { done = true; clearTimeout(t); res("ok"); } },
      (e) => { console.error(e); if (!done) { done = true; clearTimeout(t); rej(new Error(errMsg(e))); } else toast("Not saved: " + errMsg(e), true); });
  });
}
const lg = (bt, action, details) => bt.set(doc(col("logs")), { action, details, by: S.u.uid, byName: byName(), at: serverTimestamp() });
const stamp0 = () => ({ by: S.u.uid, byName: byName(), at: serverTimestamp() });

/* ---------- Generic dialog ---------- */
function modal({ title, body, submit = "Save", wide = false, onSubmit, onOpen, danger = false }) {
  const d = $("#dlg");
  d.className = wide ? "wide" : "";
  d.innerHTML = `<form novalidate><div class="mh"><h2>${title}</h2><button type="button" class="x" data-close aria-label="Close">×</button></div>
    <div class="mb">${body}</div>
    <div class="mf"><p class="err" role="alert"></p><button type="button" class="btn ghost" data-close>Cancel</button>${submit ? `<button class="btn${danger ? " danger" : ""}" data-ok>${submit}</button>` : ""}</div></form>`;
  const f = d.querySelector("form"), er = f.querySelector(".err");
  $$("[data-close]", f).forEach((b) => (b.onclick = () => d.close()));
  f.onsubmit = async (e) => {
    e.preventDefault(); er.textContent = "";
    const b = f.querySelector("[data-ok]"); if (b) b.disabled = true;
    try { const r = await onSubmit(f); if (r !== false) d.close(); }
    catch (x) { er.textContent = x.message || "Could not save."; }
    if (b) b.disabled = false;
  };
  d.showModal(); if (onOpen) onOpen(f);
  const first = f.querySelector(".mb input:not([type=hidden]):not([type=checkbox]),.mb select"); if (first) first.focus();
  return f;
}
const fail = (msg) => { throw new Error(msg); };

/* ---------- Inventory and menu helpers ---------- */
const inv = (id) => S.inv.find((i) => i.id === id);
const menuItem = (id) => S.menu.find((m) => m.id === id);
const per = (i) => (+i?.per > 0 ? +i.per : 1);
const costUse = (i) => (i ? (+i.cost || 0) / per(i) : 0);
const useUnit = (i) => (i?.useUnit || i?.unit || "");
const pl = (u, q) => (q === 1 || !u || /^(kg|g|cl|ml)\b/i.test(u)) ? u : u.replace(/^[a-z]+/i, (w) => /(s|sh|ch|x)$/i.test(w) ? w + "es" : w + "s");
function fq(i, q) {
  q = r2(q); if (!i) return String(q);
  const p = per(i); if (p <= 1 || !i.useUnit || i.useUnit === i.unit) return `${q} ${pl(i.unit, q)}`;
  const neg = q < 0; q = Math.abs(q);
  const w = Math.floor(q / p + 1e-9), rem = r2(q - w * p), out = [];
  if (w) out.push(`${w} ${pl(i.unit, w)}`); if (rem || !w) out.push(`${rem} ${pl(i.useUnit, rem)}`);
  return (neg ? "−" : "") + out.join(" + ");
}
const isLow = (i) => (+i.qty || 0) <= (+i.reorder || 0) * per(i);
const activeMenu = () => S.menu.filter((m) => m.active !== false);
const cooked = () => S.menu.filter((m) => m.kind === "cooked" && m.active !== false);
function avail(m) {
  if (m.kind === "cooked") return Math.max(0, Math.floor(m.posQty || 0));
  if (m.kind === "stock") { const i = inv(m.invId); return i ? Math.max(0, Math.floor((+i.qty || 0) / (+m.usePer || 1))) : 0; }
  return Infinity;
}
const blocking = () => S.set?.blockSales !== false;
const recipeCost = (m) => sum(m.recipe || [], (r) => (+r.qty || 0) * costUse(inv(r.inv)));
const catSort = (a, b) => { const x = CAT_ORDER.indexOf(a), y = CAT_ORDER.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || a.localeCompare(b); };

/* ---------- Date range ---------- */
function range() {
  const t = ymd(new Date()); let f = t, to = t, label = "Today";
  switch (S.rkey) {
    case "yday": f = to = addDays(t, -1); label = "Yesterday"; break;
    case "7": f = addDays(t, -6); label = "Last 7 days"; break;
    case "month": f = t.slice(0, 8) + "01"; label = "This month"; break;
    case "lmonth": { to = addDays(t.slice(0, 8) + "01", -1); f = to.slice(0, 8) + "01"; label = "Last month"; break; }
    case "custom": f = S.rfrom || t; to = S.rto || f; if (to < f) [f, to] = [to, f]; label = "Custom"; break;
  }
  const from = atYmd(f), end = atYmd(addDays(to, 1));
  const txt = f === to ? fDate(from) : fDate(from) + " to " + fDate(atYmd(to));
  return { f, to, from, end, label, txt: label === "Custom" ? txt : label + " · " + txt };
}
function subRange() {
  S.rsubs.forEach((u) => u()); S.rsubs = [];
  const R = range();
  const q = (c) => query(col(c), where("at", ">=", Timestamp.fromDate(R.from)), where("at", "<", Timestamp.fromDate(R.end)), orderBy("at", "desc"), limit(3000));
  [["orders", "orders"], ["collections", "cols"], ["production", "prod"], ["transfers", "trf"], ["writeoffs", "wo"], ["purchases", "pur"], ["expenses", "exp"], ["adjustments", "adj"]]
    .forEach(([c, k]) => { S[k] = []; S.rsubs.push(onSnapshot(q(c), (s) => { S[k] = rows(s); paint(); }, (e) => { console.error(c, e); })); });
  paint();
}

/* ---------- Auth screens ---------- */
const VIEWS = ["v-load", "v-login", "v-join", "v-setup", "v-wait", "v-block"];
function view(v, msg) {
  $("#auth").hidden = false; $("#appv").hidden = true;
  VIEWS.forEach((x) => ($("#" + x).hidden = x !== v));
  if (v === "v-block" && msg) $("#bl-msg").textContent = msg;
  S.started = false;
}
onSnapshot(doc(db, "settings", "main"), (s) => {
  S.set = s.exists() ? s.data() : null;
  $("#first-run").hidden = S.set !== null;
  if (S.set) OWNER = !!S.u && S.set.ownerUid === S.u.uid;
  if (S.started) { applySettings(); paint(); }
}, (e) => console.error("settings", e));

let joining = null;
$("#go-join").onclick = () => openJoin(false);
$("#go-join2").onclick = () => openJoin(true);
$("#go-login").onclick = () => view("v-login");
function openJoin(owner) {
  $("#j-t").textContent = owner ? "Create the owner account" : "Request access";
  $("#j-s").textContent = owner ? "This first account becomes the owner (admin) with access to everything." : "Create your login. The owner must approve you before you can use the system.";
  $("#j-m").textContent = ""; view("v-join"); $("#j-nm").focus();
}
$("#v-login").onsubmit = async (e) => {
  e.preventDefault(); hidePw(); const m = $("#li-m"); m.textContent = "";
  const em = $("#li-em").value.trim(), pw = $("#li-pw").value;
  if (!em || !pw) return (m.textContent = "Enter your email and password.");
  const b = e.submitter; b.disabled = true;
  try { await signInWithEmailAndPassword(auth, em, pw); }
  catch (x) {
    m.textContent = x.code === "auth/too-many-requests" ? "Too many attempts. Wait a few minutes or reset your password." :
      x.code === "auth/network-request-failed" ? "No internet connection." : "Sign-in failed. Check your email and password.";
  }
  b.disabled = false;
};
$("#li-forgot").onclick = async () => {
  const em = $("#li-em").value.trim(), m = $("#li-m");
  if (!em) return (m.textContent = "Type your email above first, then press “Forgot password?”.");
  try { await sendPasswordResetEmail(auth, em); } catch (e) { }
  m.innerHTML = '<span class="okmsg">If that email has an account, a reset link is on its way. Check spam too.</span>';
};
$("#v-join").onsubmit = async (e) => {
  e.preventDefault(); hidePw(); const m = $("#j-m"); m.textContent = "";
  const nm = $("#j-nm").value.trim(), em = $("#j-em").value.trim(), pw = $("#j-pw").value;
  if (!nm || !em) return (m.textContent = "Enter your full name and email.");
  if (pw.length < 8) return (m.textContent = "Use a password of at least 8 characters.");
  const b = $("#j-go"); b.disabled = true; joining = nm;
  try { const c = await createUserWithEmailAndPassword(auth, em, pw); await updateProfile(c.user, { displayName: nm }).catch(() => { }); }
  catch (x) {
    joining = null;
    m.textContent = x.code === "auth/email-already-in-use" ? "That email already has a login. Sign in instead." :
      x.code === "auth/invalid-email" ? "That email is not valid." : x.code === "auth/weak-password" ? "Choose a stronger password." :
        x.code === "auth/network-request-failed" ? "No internet connection." : "Could not create the login. Try again.";
  }
  b.disabled = false;
};
$$("[data-signout]").forEach((b) => (b.onclick = () => signOut(auth)));
const EYE_OPEN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_SHUT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 20C5 20 1 12 1 12a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>';
$$("[data-eye]").forEach((b) => {
  b.innerHTML = EYE_OPEN;
  b.onclick = () => {
    const i = document.getElementById(b.dataset.eye), show = i.type === "password";
    i.type = show ? "text" : "password"; b.innerHTML = show ? EYE_SHUT : EYE_OPEN;
    b.setAttribute("aria-pressed", String(show)); b.setAttribute("aria-label", show ? "Hide password" : "Show password");
  };
});
const hidePw = () => $$("[data-eye]").forEach((b) => { const i = document.getElementById(b.dataset.eye); if (i.type === "text") b.click(); });

$("#v-setup").onsubmit = async (e) => {
  e.preventDefault(); const m = $("#s-m"); m.textContent = "";
  const nm = $("#s-nm").value.trim(); if (!nm) return (m.textContent = "Enter the restaurant name.");
  const b = $("#s-go"); b.disabled = true;
  try {
    const u = S.u, bt = writeBatch(db);
    bt.set(doc(db, "settings", "main"), { name: nm, address: $("#s-ad").value.trim(), phone: $("#s-ph").value.trim(), currency: "₦", blockSales: true,
      footer: "Thank you for dining with us.", ownerUid: u.uid, createdAt: serverTimestamp() });
    bt.set(doc(db, "users", u.uid), { name: u.displayName || joining || u.email, email: u.email, status: "active", role: "owner", perms: {}, createdAt: serverTimestamp() });
    await bt.commit();
    if ($("#s-seed").checked) await seed();
    location.reload();
  } catch (x) {
    console.error(x);
    m.textContent = x.code === "permission-denied" ? "Setup was refused. Publish the Firestore rules first (see the setup guide), then try again." : "Could not finish setup. Check your internet and try again.";
  }
  b.disabled = false;
};

function stopAll() { S.subs.forEach((u) => u()); S.rsubs.forEach((u) => u()); S.subs = []; S.rsubs = []; S.gsubs = false; S.started = false; S.built.clear(); }

onAuthStateChanged(auth, async (u) => {
  stopAll(); S.u = u; S.me = null; OWNER = false; CAN = {};
  if (!u) { $("#li-pw").value = ""; return view("v-login"); }
  view("v-load");
  let st = null;
  try { st = await getDoc(doc(db, "settings", "main")); } catch (e) { console.error(e); }
  if (st && !st.exists()) { $("#s-nm").value = "Savoria"; return view("v-setup"); }
  if (st) S.set = st.data();
  OWNER = !!S.set && S.set.ownerUid === u.uid;
  let creating = false;
  S.subs.push(onSnapshot(doc(db, "users", u.uid), (s) => {
    const me = s.exists() ? s.data() : null;
    if (!me) {
      if (!creating) {
        creating = true;
        setDoc(doc(db, "users", u.uid), { name: joining || u.displayName || u.email, email: u.email, status: "pending", role: "", perms: {}, createdAt: serverTimestamp() })
          .catch((e) => { console.error(e); view("v-block", "Could not send your access request. Check your internet, then sign in again."); });
      }
      return view("v-wait");
    }
    S.me = me;
    if (!OWNER && me.status !== "active") {
      if (me.status === "suspended") return view("v-block", "Your access has been suspended by the owner.");
      if (me.status === "removed") return view("v-block", "You no longer have access to this system.");
      return view("v-wait");
    }
    CAN = OWNER ? {} : (me.perms || {});
    startApp();
  }, (e) => { console.error(e); view("v-block", "Could not load your account. If you were just approved, sign out and sign in again."); }));
});

/* ---------- App start, navigation and routing ---------- */
const PAGES = [
  ["dashboard", "Dashboard", () => can("dashboard"), true],
  ["sales", "Sales", () => can("sales"), false],
  ["orders", "Orders", () => can("orders") || can("void"), true],
  ["kitchen", "Kitchen", () => can("kitchen"), true],
  ["inventory", "Inventory", () => can("inventory") || can("purchases") || can("kitchen"), false],
  ["purchases", "Purchases", () => can("purchases"), true],
  ["expenses", "Expenses", () => can("expenses"), true],
  ["receivables", "Receivables", () => can("receivables"), true],
  ["reports", "Reports", () => can("reports"), true],
  ["admin", "Admin settings", () => OWNER || can("prices"), false]
];
function startApp() {
  $("#auth").hidden = true; $("#appv").hidden = false;
  $("#me-n").textContent = byName();
  $("#me-r").textContent = OWNER ? "Owner (admin)" : (ROLE[S.me.role]?.[1] || "Staff");
  $("#nav").innerHTML = PAGES.filter((p) => p[2]()).map((p) => `<a href="#${p[0]}" data-p="${p[0]}">${p[1]}</a>`).join("");
  if (!S.gsubs) {
    S.gsubs = true;
    S.subs.push(onSnapshot(col("menu"), (s) => { S.menu = rows(s).sort((a, b) => catSort(a.cat || "", b.cat || "") || a.name.localeCompare(b.name)); paint(); }, console.error));
    S.subs.push(onSnapshot(col("inventory"), (s) => { S.inv = rows(s).sort((a, b) => a.name.localeCompare(b.name)); paint(); }, console.error));
    S.subs.push(onSnapshot(query(col("orders"), where("balance", ">", 0)), (s) => { S.recv = rows(s).filter((o) => o.status !== "void").sort((a, b) => a.at - b.at); paint(); }, console.error));
    if (OWNER) {
      S.subs.push(onSnapshot(col("users"), (s) => { S.staff = s.docs.map((d) => ({ id: d.id, ...d.data() })); if (!S.staffDirty) paint(); }, console.error));
      S.subs.push(onSnapshot(query(col("logs"), orderBy("at", "desc"), limit(300)), (s) => { S.logs = rows(s); paint(); }, console.error));
    }
    subRange();
  }
  S.started = true;
  applySettings(); route();
}
function applySettings() {
  const n = S.set?.name || "Savoria";
  $("#brand").innerHTML = esc(n) + "<i></i>"; document.title = n + " | Restaurant Management";
}
function route() {
  if (!S.started) return;
  const allowed = PAGES.filter((p) => p[2]());
  let p = location.hash.slice(1);
  if (!allowed.some((x) => x[0] === p)) p = allowed[0]?.[0] || "";
  if (p !== "admin") S.staffDirty = false;
  S.page = p;
  $$("#nav a").forEach((a) => { const on = a.dataset.p === p; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  $$("main > .page").forEach((s) => (s.hidden = s.id !== "p-" + p));
  const def = PAGES.find((x) => x[0] === p);
  $("#ttl").textContent = def ? def[1] : "No access yet";
  $("#range").hidden = !(def && def[3]);
  closeSide();
  if (!p) { $("#p-dashboard").hidden = false; $("#p-dashboard").innerHTML = '<div class="card"><h2>No features assigned yet</h2><p class="mute">The owner has approved you but has not ticked any boxes for your role. Ask them to set your permissions.</p></div>'; return; }
  if (!S.built.has(p)) { SHELL[p]?.(); S.built.add(p); }
  paint(true);
}
addEventListener("hashchange", route);
let raf = 0;
function paint(now) {
  if (!S.started || !S.page) return;
  if (now === true) { cancelAnimationFrame(raf); raf = 0; return RENDER[S.page]?.(); }
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; RENDER[S.page]?.(); });
}

/* Side menu on phones */
const side = $("#side"), burger = $("#burger"), scrim = $("#scrim");
function closeSide() { side.classList.remove("open"); scrim.hidden = true; burger.setAttribute("aria-expanded", "false"); }
burger.onclick = () => { const o = side.classList.toggle("open"); scrim.hidden = !o; burger.setAttribute("aria-expanded", String(o)); if (o) side.querySelector("a")?.focus(); };
scrim.onclick = closeSide;
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeSide(); $("#cart").classList.remove("open"); } });

/* Range picker */
$("#r-sel").onchange = (e) => {
  S.rkey = e.target.value; const c = S.rkey === "custom"; $("#r-cus").hidden = !c;
  if (c) { const t = ymd(new Date()); $("#r-from").value ||= t; $("#r-to").value ||= t; $("#r-from").focus(); return; }
  subRange();
};
$("#r-go").onclick = () => { S.rfrom = $("#r-from").value; S.rto = $("#r-to").value; if (!S.rfrom) return toast("Choose a start date.", true); subRange(); };

/* Clock */
const tick = () => { const d = new Date(); $("#clock").textContent = d.toLocaleDateString("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", year: "numeric" }) + " · " + fTime(d) + " WAT"; };
tick(); setInterval(tick, 20000);

/* ---------- Shared bits ---------- */
const empty = (t) => `<p class="empty">${t}</p>`;
const kpi = (l, v, s) => `<div class="kpi"><small>${l}</small><b>${v}</b><span>${s || ""}</span></div>`;
const bars = (list, fmt = money, max = 10) => {
  const L = list.slice(0, max), t = Math.max(1, ...L.map((x) => x[1]));
  return L.length ? `<div class="bars">${L.map(([k, v]) => `<div><div class="l"><span>${esc(k)}</span><b>${fmt(v)}</b></div><div class="bar"><i style="width:${Math.round(v / t * 100)}%"></i></div></div>`).join("")}</div>` : empty("Nothing recorded in this period.");
};
const grp = (arr, kf, vf) => { const m = {}; arr.forEach((x) => { const k = kf(x); m[k] = (m[k] || 0) + (+vf(x) || 0); }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
const payText = (o) => ["cash", "pos", "transfer"].filter((k) => o.pay?.[k] > 0).map((k) => `${PLAB[k]} ${money(o.pay[k])}`).join(" · ");
function payBadge(o) {
  if (o.status === "void") return '<span class="b grey">Cancelled</span>';
  if ((o.balance || 0) <= 0) return `<span class="b ok">Paid</span>`;
  if ((o.paid || 0) > 0) return `<span class="b warn">Part paid · owes ${money(o.balance)}</span>`;
  return `<span class="b bad">Owes ${money(o.balance)}</span>`;
}
const itemsText = (o) => (o.items || []).map((i) => `${i.qty} × ${i.name}`).join(", ");
function csv(rowsA, name) {
  const q = (v) => { let s = String(v ?? ""); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\uFEFF" + rowsA.map((r) => r.map(q).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
  a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
const sales = () => S.orders.filter((o) => o.status !== "void");
function moneyIn() {
  const m = { cash: 0, pos: 0, transfer: 0 };
  sales().forEach((o) => ["cash", "pos", "transfer"].forEach((k) => (m[k] += +o.pay?.[k] || 0)));
  S.cols.forEach((c) => (m[c.method] = (m[c.method] || 0) + (+c.amount || 0)));
  return m;
}

/* ---------- Receipt and stamp ---------- */
function stampSvg(d, status) {
  const nm = esc((S.set?.name || "Savoria").toUpperCase());
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${nm} stamp, ${esc(fDate(d))} ${esc(fTime(d))} WAT">
  <defs><path id="stp" d="M100,100 m-73,0 a73,73 0 1,1 146,0 a73,73 0 1,1 -146,0"/></defs>
  <rect width="200" height="200" fill="#fff"/>
  <g fill="none" stroke="#1E3A8A"><circle cx="100" cy="100" r="96" stroke-width="4"/><circle cx="100" cy="100" r="89" stroke-width="1.2"/><circle cx="100" cy="100" r="64" stroke-width="1.2"/></g>
  <text font-family="Inter,Arial,sans-serif" font-weight="700" font-size="14" fill="#1E3A8A" letter-spacing="1.5"><textPath href="#stp" textLength="452" lengthAdjust="spacing">★ ${nm} ★ RESTAURANT ★ ${nm} ★ OFFICIAL ★</textPath></text>
  <text x="100" y="60" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="13" fill="#1E3A8A" letter-spacing="2">${esc(status)}</text>
  <image href="${SIG}" x="64" y="64" width="72" height="50" preserveAspectRatio="xMidYMid meet"/>
  <text x="100" y="127" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="600" fill="#1E3A8A">${esc(fDate(d))}</text>
  <text x="100" y="142" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="800" fill="#1E3A8A">${esc(fTime(d))} WAT</text>
</svg>`;
}
function showReceipt(o) {
  const st = o.status === "void" ? "CANCELLED" : (o.balance || 0) <= 0 ? "PAID" : (o.paid || 0) > 0 ? "PART PAID" : "NOT PAID";
  const P = S.set || {};
  $("#rc").innerHTML = `<div class="rh"><b>${esc((P.name || "Savoria").toUpperCase())}</b>${P.address ? `<div class="mute">${esc(P.address)}</div>` : ""}${P.phone ? `<div class="mute">${esc(P.phone)}</div>` : ""}</div>
    <div>Receipt <b>${esc(o.no)}</b><br>${esc(fDT(o.at))}<br>Served by: ${esc(o.byName || "")}<br>${esc(o.type || "")}${o.note ? " · " + esc(o.note) : ""}${o.customer ? "<br>Customer: " + esc(o.customer) + (o.phone ? " · " + esc(o.phone) : "") : ""}</div>
    <table><thead><tr><th>Item</th><th class="n">Qty</th><th class="n">Price</th><th class="n">Amount</th></tr></thead><tbody>
    ${(o.items || []).map((i) => `<tr><td>${esc(i.name)}</td><td class="n">${i.qty}</td><td class="n">${money(i.price)}</td><td class="n">${money(i.qty * i.price)}</td></tr>`).join("")}</tbody></table>
    <div class="tot"><span>Total</span><span>${money(o.total)}</span></div>
    <div class="pl">${["cash", "pos", "transfer"].filter((k) => o.pay?.[k] > 0).map((k) => `<div><span>${PLAB[k]}${k === "cash" && o.change ? " (received " + money(o.tendered) + ")" : ""}</span><span>${money(o.pay[k])}</span></div>`).join("")}
    ${o.change ? `<div><span>Change given</span><span>${money(o.change)}</span></div>` : ""}
    ${o.ref ? `<div><span>Reference</span><span>${esc(o.ref)}</span></div>` : ""}
    ${(o.balance || 0) > 0 && o.status !== "void" ? `<div><b>Balance owed</b><b>${money(o.balance)}</b></div>` : ""}
    ${o.status === "void" ? `<div><span>Cancelled: ${esc(o.voidReason || "")}</span></div>` : ""}</div>
    <div class="st">${stampSvg(o.at, st)}</div>
    <p class="ft">${esc(P.footer || "Thank you for dining with us.")}<br>Keep this receipt for any complaint.</p>`;
  $("#d-rcpt").showModal();
}
$$("#d-rcpt [data-x]").forEach((b) => (b.onclick = () => $("#d-rcpt").close()));
$("#rc-print").onclick = () => { document.body.classList.add("p-rc"); window.print(); };
addEventListener("afterprint", () => document.body.classList.remove("p-rc", "p-rp"));

/* =====================================================================
   DASHBOARD
   ===================================================================== */
const SHELL = {}, RENDER = {};
SHELL.dashboard = () => { $("#p-dashboard").innerHTML = '<div id="dash" style="display:grid;gap:1.5rem"></div>'; };
RENDER.dashboard = () => {
  const O = sales(), s = sum(O, (o) => o.total), n = O.length, M = moneyIn(), got = M.cash + M.pos + M.transfer;
  const ex = sum(S.exp, (x) => x.amount), pu = sum(S.pur, (x) => x.total), owed = sum(S.recv, (o) => o.balance);
  const low = S.inv.filter((i) => i.active !== false && isLow(i)), voids = S.orders.filter((o) => o.status === "void");
  const counter = cooked().filter((m) => (m.posQty || 0) > 0 || (m.kitchenQty || 0) > 0);
  const al = [
    low.length && `<a class="alert" href="#inventory">${low.length} kitchen item${low.length > 1 ? "s" : ""} low or finished</a>`,
    S.recv.length && `<a class="alert" href="#receivables">${S.recv.length} customer debt${S.recv.length > 1 ? "s" : ""} unpaid (${money(owed)})</a>`,
    voids.length && `<a class="alert" href="#orders">${voids.length} cancelled sale${voids.length > 1 ? "s" : ""} in this period</a>`
  ].filter(Boolean);
  const best = grp(O.flatMap((o) => o.items || []), (i) => i.name, (i) => i.qty);
  $("#dash").innerHTML = `<p class="mute">${esc(range().txt)}</p>
  <div class="alerts">${al.length ? al.join("") : '<span class="alert good">Nothing needs attention right now</span>'}</div>
  <div class="kpis">
    ${kpi("Sales", money(s), n ? `${n} sale${n > 1 ? "s" : ""} · average ${money(s / n)}` : "No sales yet")}
    ${kpi("Money received", money(got), `Cash ${money(M.cash)} · POS ${money(M.pos)} · Transfer ${money(M.transfer)}`)}
    ${kpi("Owed by customers", money(owed), S.recv.length ? `${S.recv.length} unpaid` : "Nobody owes")}
    ${kpi("Expenses", money(ex), S.exp.length + " recorded")}
    ${kpi("Purchases", money(pu), S.pur.length + " recorded")}
    ${kpi("Sales minus spending", money(s - ex - pu), "Sales − purchases − expenses")}
  </div>
  <div class="cols">
    <div class="card"><h2>Latest sales</h2><div class="tw">${O.length ? `<table><thead><tr><th>Receipt</th><th>Items</th><th class="n">Total</th><th>Payment</th></tr></thead><tbody>
      ${S.orders.slice(0, 10).map((o) => `<tr class="${o.status === "void" ? "void" : ""}"><td><b>${esc(o.no)}</b><br><small>${fTime(o.at)} · ${esc(o.byName || "")}</small></td><td>${esc(itemsText(o))}</td><td class="n">${money(o.total)}</td><td>${payBadge(o)}</td></tr>`).join("")}
      </tbody></table>` : empty("No sales in this period.")}</div></div>
    <div style="display:grid;gap:1.5rem;align-content:start">
      <div class="card"><h2>Money received by method</h2>${bars([["Cash", M.cash], ["POS", M.pos], ["Transfer", M.transfer]].filter((x) => x[1] > 0))}</div>
      <div class="card"><h2>Food ready</h2>${counter.length ? `<table><thead><tr><th>Food</th><th class="n">Kitchen</th><th class="n">Counter</th></tr></thead><tbody>${counter.map((m) => `<tr><td>${esc(m.name)}</td><td class="n">${r2(m.kitchenQty || 0)}</td><td class="n"><b>${r2(m.posQty || 0)}</b></td></tr>`).join("")}</tbody></table>` : empty("No cooked food in the kitchen or at the counter.")}</div>
      <div class="card"><h2>Best sellers</h2>${bars(best, (v) => v + " sold", 6)}</div>
    </div>
  </div>`;
};

/* =====================================================================
   SALES (point of sale)
   ===================================================================== */
SHELL.sales = () => {
  $("#q").oninput = (e) => { S.q = e.target.value.trim().toLowerCase(); RENDER.sales(); };
  $("#cats").onclick = (e) => { const b = e.target.closest("[data-c]"); if (b) { S.cat = b.dataset.c; RENDER.sales(); } };
  $("#foods").onclick = (e) => { const b = e.target.closest("[data-id]"); if (b && !b.disabled) addCart(b.dataset.id, 1); };
  $("#cartbar").onclick = () => { $("#cart").classList.add("open"); $("#cart button")?.focus(); };
  $("#cart").onclick = (e) => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.inc) addCart(t.dataset.inc, 1);
    else if (t.dataset.dec) addCart(t.dataset.dec, -1);
    else if (t.dataset.del) { S.cart.delete(t.dataset.del); RENDER.sales(); }
    else if (t.id === "c-clear") { if (S.cart.size && confirm("Clear this order?")) { S.cart.clear(); RENDER.sales(); } }
    else if (t.id === "c-close") $("#cart").classList.remove("open");
    else if (t.id === "c-pay") charge();
  };
};
function addCart(id, d) {
  const m = menuItem(id); if (!m) return;
  const q = (S.cart.get(id) || 0) + d;
  if (d > 0 && blocking() && q > avail(m)) {
    return toast(m.kind === "cooked" ? `Only ${avail(m)} ${m.unit || "plate"}(s) of ${m.name} at the counter. Ask the kitchen to move more.` : `Only ${avail(m)} ${m.name} left in store.`, true);
  }
  q <= 0 ? S.cart.delete(id) : S.cart.set(id, q);
  RENDER.sales();
}
const cartLines = () => [...S.cart].map(([id, qty]) => ({ m: menuItem(id), qty })).filter((x) => x.m);
const cartTotal = () => sum(cartLines(), (x) => x.qty * (+x.m.price || 0));
RENDER.sales = () => {
  const items = activeMenu(), cats = [...new Set(items.map((m) => m.cat || "Other"))].sort(catSort);
  if (S.cat !== "All" && !cats.includes(S.cat)) S.cat = "All";
  $("#cats").innerHTML = ["All", ...cats].map((c) => `<button type="button" class="chip" data-c="${esc(c)}" aria-pressed="${c === S.cat}">${esc(c)}</button>`).join("");
  const L = items.filter((m) => S.q ? (m.name + " " + (m.cat || "")).toLowerCase().includes(S.q) : (S.cat === "All" || (m.cat || "Other") === S.cat))
    .sort((a, b) => (blocking() ? (avail(b) > 0) - (avail(a) > 0) : 0) || catSort(a.cat || "", b.cat || "") || a.name.localeCompare(b.name));
  $("#foods").innerHTML = L.length ? L.map((m) => {
    const a = avail(m), inC = S.cart.get(m.id) || 0, out = blocking() && a <= 0;
    const at = m.kind === "cooked" ? (a > 0 ? `${a} left at counter` : "Not at counter yet") : m.kind === "stock" ? (a > 0 ? `${a} in store` : "Out of stock") : "";
    return `<button type="button" class="food${inC ? " sel" : ""}" data-id="${m.id}"${out ? " disabled" : ""} aria-label="${esc(m.name)}, ${money(m.price)} per ${esc(m.unit || "plate")}${inC ? ", " + inC + " in order" : ""}">
      <span class="fn">${esc(m.name)}</span><span class="fp">${money(m.price)} <small>/ ${esc(m.unit || "plate")}</small></span>
      ${at ? `<span class="fa${a <= 5 ? " low" : ""}">${at}</span>` : ""}${inC ? `<span class="q">${inC}</span>` : ""}</button>`;
  }).join("") : empty(S.q ? "No food or drink matches that search." : "No items in this category.");
  const CL = cartLines(), tot = cartTotal(), cnt = sum(CL, (x) => x.qty);
  $("#cart").innerHTML = `<div class="ch"><h2>Current order</h2><span class="row"><button type="button" class="lnk" id="c-clear"${CL.length ? "" : " hidden"}>Clear</button><button type="button" class="x cartx" id="c-close" aria-label="Close order">×</button></span></div>
    <div class="cl">${CL.length ? CL.map(({ m, qty }) => `<div class="cline"><div><div class="nm">${esc(m.name)}</div><div class="pr">${money(m.price)} per ${esc(m.unit || "plate")}</div></div>
      <div class="lt">${money(qty * m.price)}</div>
      <div class="qty"><button type="button" data-dec="${m.id}" aria-label="One less ${esc(m.name)}">−</button><span aria-live="polite">${qty}</span><button type="button" data-inc="${m.id}" aria-label="One more ${esc(m.name)}">+</button></div>
      <div style="text-align:right"><button type="button" class="lnk" data-del="${m.id}">Remove</button></div></div>`).join("") : empty("Tap a food or drink to add it.")}</div>
    <div class="cf"><div class="total"><span>${cnt} item${cnt === 1 ? "" : "s"}</span><b>${money(tot)}</b></div>
    <button type="button" class="btn block" id="c-pay"${CL.length ? "" : " disabled"} style="min-height:52px;font-size:1.05rem">Take payment · ${money(tot)}</button></div>`;
  $("#cartbar").textContent = CL.length ? `View order · ${cnt} item${cnt === 1 ? "" : "s"} · ${money(tot)}` : "Order is empty";
  $("#cartbar").hidden = !CL.length;
  $("#c-close").hidden = innerWidth > 1100;
};

function charge() {
  const CL = cartLines(), total = Math.round(cartTotal()); if (!CL.length) return;
  $("#cart").classList.remove("open");
  modal({
    title: "Take payment", submit: "Complete sale", wide: true,
    body: `<div class="sum"><div class="big"><span>Amount to pay</span><span>${money(total)}</span></div><div class="mute">${esc(CL.map((x) => x.qty + " × " + x.m.name).join(", "))}</div></div>
    <div class="grid2"><label>Order type<select name="type"><option>Dine-in</option><option>Takeaway</option><option>Delivery</option></select></label>
      <label>Table or note <span class="hint">(optional)</span><input name="note" maxlength="80" placeholder="e.g. Table 4"></label></div>
    <fieldset style="border:0;display:grid;gap:.5rem"><legend style="font-weight:600;margin-bottom:.5rem">How is the customer paying?</legend>
      <div class="methods">${METHODS.map((m, i) => `<label><input type="radio" name="method" value="${m[0]}"${i === 0 ? " checked" : ""}><span>${m[1]}</span></label>`).join("")}</div></fieldset>
    <div class="grid2">
      <label data-f="cash">Cash received (₦)<input name="cash" type="number" min="0" step="1" inputmode="numeric"></label>
      <label data-f="pos">POS amount (₦)<input name="pos" type="number" min="0" step="1" inputmode="numeric"></label>
      <label data-f="transfer">Transfer amount (₦)<input name="transfer" type="number" min="0" step="1" inputmode="numeric"></label>
    </div>
    <label data-f="ref">Transfer or POS reference <span class="hint">(optional)</span><input name="ref" maxlength="40"></label>
    <div class="grid2"><label>Customer name <span class="hint" id="c-h">(optional)</span><input name="cust" maxlength="60" autocomplete="off"></label>
      <label>Customer phone<input name="phone" type="tel" maxlength="20" autocomplete="off"></label></div>
    <div class="sum" id="psum" aria-live="polite"></div>`,
    onOpen: (f) => {
      const fields = ["cash", "pos", "transfer"];
      const meth = () => METHODS.find((m) => m[0] === f.method.value);
      const setM = () => {
        const m = meth(); fields.forEach((k) => { $(`[data-f=${k}]`, f).hidden = !m[2].includes(k); f[k].value = ""; });
        $("[data-f=ref]", f).hidden = !m[2].some((k) => k !== "cash");
        if (m[2].length === 1) f[m[2][0]].value = total;
        calc(); if (m[2][0]) f[m[2][0]].focus();
      };
      const calc = () => {
        const m = meth(), v = Object.fromEntries(fields.map((k) => [k, m[2].includes(k) ? Math.round(num(f[k].value)) : 0]));
        const non = v.pos + v.transfer, cashKept = Math.max(0, Math.min(v.cash, total - non)), change = Math.max(0, v.cash - cashKept);
        const paid = Math.min(total, cashKept + non), bal = total - paid;
        $("#c-h").textContent = bal > 0 ? "(needed: customer owes)" : "(optional)";
        $("#psum").innerHTML = `<div><span>Paid now</span><b>${money(paid)}</b></div>${change ? `<div class="big"><span>Change to give</span><span>${money(change)}</span></div>` : ""}
          ${non > total ? `<div class="err">POS + transfer is more than the bill.</div>` : ""}
          ${bal > 0 ? `<div class="big" style="color:var(--bad)"><span>Still owed</span><span>${money(bal)}</span></div><div class="mute">This will go to Receivables. Enter the customer's name and phone.</div>` : ""}`;
        return { ...v, non, cashKept, change, paid, bal };
      };
      f.addEventListener("change", (e) => { if (e.target.name === "method") setM(); });
      f.addEventListener("input", (e) => {
        const m = meth();
        if (m[2].length === 2 && e.target.name === m[2][0]) f[m[2][1]].value = Math.max(0, total - Math.round(num(e.target.value))) || "";
        calc();
      });
      f._calc = calc; setM();
    },
    onSubmit: async (f) => {
      const c = f._calc(), m = METHODS.find((x) => x[0] === f.method.value);
      if (c.non > total) fail("POS + transfer is more than the bill.");
      const cust = f.cust.value.trim(), phone = f.phone.value.trim();
      if (c.bal > 0 && (!cust || phone.replace(/\D/g, "").length < 7)) fail("The customer still owes " + money(c.bal) + ". Enter their name and phone number.");
      for (const { m: it, qty } of cartLines()) if (blocking() && qty > avail(it)) fail(`Only ${avail(it)} of ${it.name} available now. Reduce the order.`);
      const now = new Date(), no = "SV" + ymd(now).slice(2).replace(/-/g, "") + "-" + hhmm(now) + "-" + Math.random().toString(36).slice(2, 5).toUpperCase();
      const items = cartLines().map(({ m: it, qty }) => ({ id: it.id, name: it.name, qty, price: Math.round(+it.price || 0), unit: it.unit || "plate" }));
      const bt = writeBatch(db), ref = doc(col("orders"));
      const o = { no, items, total, pay: { cash: c.cashKept, pos: c.pos, transfer: c.transfer }, tendered: c.cash, change: c.change, paid: c.paid, balance: c.bal,
        method: m[1], ref: f.ref.value.trim(), type: f.type.value, note: f.note.value.trim(), customer: cust, phone, status: "done", day: ymd(now), ...stamp0() };
      bt.set(ref, o);
      cartLines().forEach(({ m: it, qty }) => {
        if (it.kind === "cooked") bt.update(doc(db, "menu", it.id), { posQty: increment(-qty) });
        if (it.kind === "stock" && it.invId) bt.update(doc(db, "inventory", it.invId), { qty: increment(-qty * (+it.usePer || 1)) });
      });
      await commit(bt);
      S.cart.clear(); RENDER.sales();
      $("#dlg").close(); showReceipt({ ...o, id: ref.id, at: now });
      return false;
    }
  });
}

/* =====================================================================
   ORDERS
   ===================================================================== */
SHELL.orders = () => {
  $("#p-orders").innerHTML = `<div class="ph"><input type="search" id="o-q" placeholder="Search receipt no., customer, phone or food" style="max-width:420px" aria-label="Search sales">
    <select id="o-f" style="width:auto" aria-label="Filter"><option value="">All sales</option><option value="paid">Fully paid</option><option value="owed">Owing</option><option value="void">Cancelled</option></select>
    <select id="o-t" style="width:auto" aria-label="Order type"><option value="">All types</option><option>Dine-in</option><option>Takeaway</option><option>Delivery</option></select>
    <span class="sp"></span><button class="btn ghost" id="o-x">Export to spreadsheet (CSV)</button></div>
    <p class="mute" id="o-s"></p><div class="card"><div class="tw" id="o-l"></div></div>`;
  ["#o-q", "#o-f", "#o-t"].forEach((s) => ($(s).oninput = RENDER.orders));
  $("#o-l").onclick = (e) => {
    const t = e.target.closest("button"); if (!t) return;
    const o = S.orders.find((x) => x.id === t.dataset.id); if (!o) return;
    if (t.dataset.a === "r") showReceipt(o); else if (t.dataset.a === "v") voidSale(o);
  };
  $("#o-x").onclick = () => {
    const r = [["Receipt", "Date", "Time (WAT)", "Served by", "Type", "Customer", "Phone", "Items", "Total", "Cash", "POS", "Transfer", "Owed", "Status", "Cancel reason"]];
    oList().forEach((o) => r.push([o.no, ymd(o.at), fTime(o.at), o.byName, o.type, o.customer, o.phone, itemsText(o), o.total, o.pay?.cash || 0, o.pay?.pos || 0, o.pay?.transfer || 0, o.balance || 0, o.status === "void" ? "Cancelled" : "Done", o.voidReason || ""]));
    csv(r, `sales_${range().f}_to_${range().to}.csv`);
  };
};
function oList() {
  const q = ($("#o-q")?.value || "").trim().toLowerCase(), f = $("#o-f")?.value, t = $("#o-t")?.value;
  return S.orders.filter((o) => (!q || [o.no, o.customer, o.phone, itemsText(o)].join(" ").toLowerCase().includes(q))
    && (!t || o.type === t) && (!f || (f === "void" ? o.status === "void" : o.status !== "void" && (f === "owed" ? o.balance > 0 : o.balance <= 0))));
}
RENDER.orders = () => {
  const L = oList(), ok = L.filter((o) => o.status !== "void");
  $("#o-s").textContent = `${range().txt} · ${L.length} sale${L.length === 1 ? "" : "s"} · ${money(sum(ok, (o) => o.total))} (cancelled sales left out of total)`;
  $("#o-l").innerHTML = L.length ? `<table><thead><tr><th>Receipt</th><th>Items</th><th>Customer</th><th class="n">Total</th><th>Payment</th><th>Served by</th><th></th></tr></thead><tbody>
    ${L.map((o) => `<tr class="${o.status === "void" ? "void" : ""}"><td><b>${esc(o.no)}</b><br><small>${fShort(o.at)} · ${esc(o.type || "")}</small></td><td>${esc(itemsText(o))}</td>
    <td>${esc(o.customer || "Walk-in")}${o.phone ? `<br><small>${esc(o.phone)}</small>` : ""}</td><td class="n">${money(o.total)}</td>
    <td>${payBadge(o)}<br><small>${esc(payText(o))}</small>${o.status === "void" ? `<br><small>By ${esc(o.voidByName || "")}: ${esc(o.voidReason || "")}</small>` : ""}</td><td>${esc(o.byName || "")}</td>
    <td><div class="row"><button class="btn ghost sm" data-a="r" data-id="${o.id}">Receipt</button>${o.status !== "void" && can("void") ? `<button class="btn danger sm" data-a="v" data-id="${o.id}">Cancel sale</button>` : ""}</div></td></tr>`).join("")}</tbody></table>` : empty("No sales match. Change the search or the date range.");
};
function voidSale(o) {
  modal({
    title: "Cancel sale " + esc(o.no), submit: "Cancel this sale", danger: true,
    body: `<div class="note warn">Cancelling puts the food back at the counter and removes ${money(o.total)} from sales. The cancellation is recorded with your name and the time, and the owner can see it.</div>
      <p>${esc(itemsText(o))}</p>
      <label>Reason<select name="r"><option value="">Choose a reason</option><option>Customer changed their mind</option><option>Wrong item entered</option><option>Entered twice by mistake</option><option>Payment failed</option><option>Other</option></select></label>
      <label>Details<input name="d" maxlength="120" placeholder="Explain briefly"></label>`,
    onSubmit: async (f) => {
      if (!f.r.value) fail("Choose a reason."); if (f.r.value === "Other" && !f.d.value.trim()) fail("Explain the reason.");
      const reason = f.r.value + (f.d.value.trim() ? ": " + f.d.value.trim() : ""), bt = writeBatch(db);
      bt.update(doc(db, "orders", o.id), { status: "void", voidReason: reason, voidBy: S.u.uid, voidByName: byName(), voidAt: serverTimestamp(), balance: 0 });
      (o.items || []).forEach((i) => {
        const m = menuItem(i.id); if (!m) return;
        if (m.kind === "cooked") bt.update(doc(db, "menu", m.id), { posQty: increment(i.qty) });
        if (m.kind === "stock" && m.invId) bt.update(doc(db, "inventory", m.invId), { qty: increment(i.qty * (+m.usePer || 1)) });
      });
      lg(bt, "Cancelled sale", `${o.no} · ${money(o.total)} · ${reason}`);
      await commit(bt); toast("Sale cancelled");
    }
  });
}

/* =====================================================================
   KITCHEN: cooking, moving food to the counter, write-offs and counts
   ===================================================================== */
SHELL.kitchen = () => {
  $("#p-kitchen").innerHTML = `<div class="ph noprint"><button class="btn" id="k-cook">Record cooking</button><button class="btn" id="k-move">Move food to counter</button>
    <button class="btn ghost" id="k-count">Count food at counter</button><button class="btn ghost" id="k-wo">Write off food</button></div>
    <div class="card"><h2>Cooked food right now</h2><p class="mute" style="margin:-.5rem 0 1rem">Kitchen = cooked but not yet sent out. Counter = ready for sale. Sales can only use what is at the counter.</p><div class="tw" id="k-bal"></div></div>
    <div class="card"><h2>Cooking records</h2><p class="mute" id="k-rt" style="margin:-.5rem 0 1rem"></p><div class="tw" id="k-prod"></div></div>
    <div class="card"><h2>Moved to counter</h2><div class="tw" id="k-trf"></div></div>
    <div class="card"><h2>Write-offs and counter counts</h2><div class="tw" id="k-wol"></div></div>`;
  $("#k-cook").onclick = cookDlg; $("#k-move").onclick = moveDlg; $("#k-wo").onclick = woDlg; $("#k-count").onclick = countDlg;
};
RENDER.kitchen = () => {
  const C = cooked();
  $("#k-rt").textContent = range().txt;
  $("#k-bal").innerHTML = C.length ? `<table><thead><tr><th>Food</th><th>1 container gives</th><th class="n">In kitchen</th><th class="n">At counter</th><th class="n">Counter value</th><th class="n">From 1 container: sales / cost / gain</th></tr></thead><tbody>
    ${C.map((m) => { const g = (+m.perC || 0) * (+m.price || 0), c = recipeCost(m); return `<tr><td><b>${esc(m.name)}</b></td><td>1 ${esc(m.container || "cooler")} = ${r2(m.perC || 0)} ${esc(m.unit || "plate")}s</td>
      <td class="n">${r2(m.kitchenQty || 0)}</td><td class="n"><b>${r2(m.posQty || 0)}</b></td><td class="n">${money((m.posQty || 0) * m.price)}</td>
      <td class="n">${money(g)} / ${c ? money(c) : "—"} / <b>${c ? money(g - c) : "set costs"}</b></td></tr>`; }).join("")}</tbody></table>` : empty("No cooked foods on the menu yet. The owner can add them in Admin settings → Menu and prices.");
  $("#k-prod").innerHTML = S.prod.length ? `<table><thead><tr><th>Time</th><th>Food</th><th>Cooked</th><th>Ingredients used</th><th class="n">Cost</th><th class="n">Expected sales</th><th>By</th></tr></thead><tbody>
    ${S.prod.map((p) => `<tr><td>${fShort(p.at)}</td><td><b>${esc(p.name)}</b></td><td>${r2(p.containers)} ${esc(p.container)} = ${r2(p.units)} ${esc(p.unit)}s</td>
    <td><small>${esc((p.ings || []).map((i) => `${i.name} ${r2(i.qty)} ${i.useUnit}`).join(", "))}</small></td><td class="n">${money(p.cost)}</td><td class="n">${money(p.expected)}</td><td>${esc(p.byName)}</td></tr>`).join("")}</tbody></table>` : empty("No cooking recorded in this period.");
  $("#k-trf").innerHTML = S.trf.length ? `<table><thead><tr><th>Time</th><th>Food</th><th class="n">Quantity</th><th class="n">Value</th><th>Sent by</th><th>Received at counter by</th></tr></thead><tbody>
    ${S.trf.map((t) => `<tr><td>${fShort(t.at)}</td><td><b>${esc(t.name)}</b></td><td class="n">${r2(t.units)} ${esc(t.unit)}s${t.containers ? `<br><small>${r2(t.containers)} ${esc(t.container)}</small>` : ""}</td><td class="n">${money(t.value)}</td><td>${esc(t.byName)}</td><td>${esc(t.receiver || "")}</td></tr>`).join("")}</tbody></table>` : empty("Nothing moved to the counter in this period.");
  $("#k-wol").innerHTML = S.wo.length ? `<table><thead><tr><th>Time</th><th>Food</th><th>Type</th><th class="n">Quantity</th><th class="n">Value</th><th>Reason</th><th>By</th></tr></thead><tbody>
    ${S.wo.map((w) => `<tr><td>${fShort(w.at)}</td><td><b>${esc(w.name)}</b></td><td>${w.kind === "count" ? (w.units > 0 ? '<span class="b bad">Missing at count</span>' : '<span class="b info">Extra at count</span>') : `<span class="b warn">Write-off (${esc(w.from)})</span>`}</td>
    <td class="n">${r2(Math.abs(w.units))}</td><td class="n">${money(Math.abs(w.value))}</td><td>${esc(w.reason)}</td><td>${esc(w.byName)}</td></tr>`).join("")}</tbody></table>` : empty("No write-offs or counts in this period.");
};
const ingOpts = (sel) => '<option value="">Choose item</option>' + S.inv.filter((i) => i.active !== false && i.cat !== "Drinks").map((i) => opt(i.id, i.name, i.id === sel)).join("");
const ingLine = (id = "", q = "") => `<div class="ln"><label>Item<select name="ii">${ingOpts(id)}</select></label><label><span class="u">Amount</span><input name="iq" type="number" min="0" step="any" value="${q}"></label><span class="hint av" style="align-self:center"></span><button type="button" class="rm" aria-label="Remove ingredient">✕</button></div>`;
function lineRefresh(f) {
  $$(".ln", f).forEach((l) => {
    const i = inv(l.querySelector("select").value);
    l.querySelector(".u").textContent = i ? `Amount (${useUnit(i)})` : "Amount";
    l.querySelector(".av").textContent = i ? `In store: ${fq(i, i.qty || 0)}` : "";
  });
}
function cookDlg() {
  const C = cooked(); if (!C.length) return toast("No cooked foods on the menu yet.", true);
  modal({
    title: "Record cooking", submit: "Save cooking record", wide: true,
    body: `<div class="grid2"><label>Food cooked<select name="m">${C.map((m) => opt(m.id, m.name)).join("")}</select></label>
      <label><span id="ck-c">How many containers?</span><input name="c" type="number" min="0.25" step="0.25" value="1"></label></div>
      <div class="note" id="ck-x" aria-live="polite"></div>
      <div><h3>Ingredients taken from the store</h3><p class="hint">Filled from this food's recipe. Change any amount to what was really used. It is deducted from Inventory.</p></div>
      <div class="lines" id="ings"></div><div><button type="button" class="btn ghost sm" id="add-ing">+ Add ingredient</button></div>`,
    onOpen: (f) => {
      const fill = () => {
        const m = menuItem(f.m.value), c = num(f.c.value);
        $("#ck-c").textContent = `How many ${m.container || "cooler"}s?`;
        $("#ings").innerHTML = (m.recipe || []).map((r) => ingLine(r.inv, r2(r.qty * c))).join("") || ingLine();
        lineRefresh(f); calc();
      };
      const calc = () => {
        const m = menuItem(f.m.value), c = num(f.c.value), u = r2(c * (+m.perC || 0));
        const cost = sum($$(".ln", f), (l) => num(l.querySelector("input").value) * costUse(inv(l.querySelector("select").value)));
        $("#ck-x").innerHTML = `Expected: <b>${u} ${esc(m.unit || "plate")}s</b> (${r2(c)} ${esc(m.container || "cooler")} × ${r2(m.perC || 0)}) · Sales value <b>${money(u * m.price)}</b>${cost ? ` · Ingredient cost ${money(cost)} · Expected gain <b>${money(u * m.price - cost)}</b>` : ""}`;
      };
      f.m.onchange = fill; f.c.oninput = calc; f.c.onchange = fill;
      $("#add-ing").onclick = () => { $("#ings").insertAdjacentHTML("beforeend", ingLine()); lineRefresh(f); };
      $("#ings").onclick = (e) => { if (e.target.closest(".rm")) { e.target.closest(".ln").remove(); calc(); } };
      $("#ings").onchange = () => { lineRefresh(f); calc(); }; $("#ings").oninput = calc;
      fill();
    },
    onSubmit: async (f) => {
      const m = menuItem(f.m.value), c = num(f.c.value); if (!(c > 0)) fail("Enter how many containers were cooked.");
      if (!(+m.perC > 0)) fail(`Set how many ${m.unit || "plate"}s one ${m.container || "cooler"} of ${m.name} gives (Admin settings → Menu and prices).`);
      const use = {};
      $$(".ln", f).forEach((l) => { const id = l.querySelector("select").value, q = num(l.querySelector("input").value); if (id && q > 0) use[id] = (use[id] || 0) + q; });
      const ings = Object.entries(use).map(([id, q]) => { const i = inv(id); if (q > (+i.qty || 0) + 1e-9) fail(`Not enough ${i.name} in store (have ${fq(i, i.qty || 0)}). Record the purchase or count first.`); return { id, name: i.name, qty: r2(q), useUnit: useUnit(i), cost: Math.round(q * costUse(i)) }; });
      if (!ings.length) fail("Add at least one ingredient used.");
      const units = r2(c * m.perC), bt = writeBatch(db);
      bt.set(doc(col("production")), { menuId: m.id, name: m.name, containers: c, container: m.container || "cooler", units, unit: m.unit || "plate", ings, cost: sum(ings, (x) => x.cost), expected: Math.round(units * m.price), ...stamp0() });
      ings.forEach((x) => bt.update(doc(db, "inventory", x.id), { qty: increment(-x.qty) }));
      bt.update(doc(db, "menu", m.id), { kitchenQty: increment(units) });
      await commit(bt); toast(`${units} ${m.unit || "plate"}s of ${m.name} added to the kitchen`);
    }
  });
}
function moveDlg() {
  const C = cooked().filter((m) => (m.kitchenQty || 0) > 0);
  if (!C.length) return toast("No cooked food is waiting in the kitchen. Record cooking first.", true);
  modal({
    title: "Move food to counter", submit: "Move to counter",
    body: `<label>Food<select name="m">${C.map((m) => opt(m.id, `${m.name} (${r2(m.kitchenQty)} in kitchen)`)).join("")}</select></label>
      <div class="grid2"><label><span id="mv-c">Containers</span><input name="c" type="number" min="0" step="0.25"></label><label><span id="mv-u">Plates</span><input name="u" type="number" min="1" step="1" required></label></div>
      <p class="hint">Type the containers and the plates fill in, or type the plates directly.</p>
      <label>Received at the counter by<input name="r" maxlength="60" placeholder="Name of the person who received it" required></label>
      <div class="note" id="mv-x"></div>`,
    onOpen: (f) => {
      const up = () => { const m = menuItem(f.m.value); $("#mv-c").textContent = `How many ${m.container || "cooler"}s`; $("#mv-u").textContent = `${m.unit || "plate"}s`.replace(/^./, (x) => x.toUpperCase()); $("#mv-x").textContent = `In kitchen: ${r2(m.kitchenQty)} · At counter: ${r2(m.posQty || 0)}`; };
      f.m.onchange = () => { f.c.value = ""; f.u.value = ""; up(); };
      f.c.oninput = () => { const m = menuItem(f.m.value); f.u.value = Math.round(num(f.c.value) * (+m.perC || 0)) || ""; };
      up();
    },
    onSubmit: async (f) => {
      const m = menuItem(f.m.value), u = Math.round(num(f.u.value)), rc = f.r.value.trim();
      if (!(u > 0)) fail("Enter how many were moved."); if (u > (m.kitchenQty || 0) + 1e-9) fail(`Only ${r2(m.kitchenQty)} in the kitchen.`); if (!rc) fail("Enter who received it at the counter.");
      const bt = writeBatch(db);
      bt.set(doc(col("transfers")), { menuId: m.id, name: m.name, units: u, unit: m.unit || "plate", containers: num(f.c.value) || 0, container: m.container || "cooler", value: Math.round(u * m.price), receiver: rc, ...stamp0() });
      bt.update(doc(db, "menu", m.id), { kitchenQty: increment(-u), posQty: increment(u) });
      await commit(bt); toast(`${u} ${m.unit || "plate"}s of ${m.name} now at the counter`);
    }
  });
}
function woDlg() {
  const C = cooked().filter((m) => (m.kitchenQty || 0) > 0 || (m.posQty || 0) > 0);
  if (!C.length) return toast("There is no cooked food to write off.", true);
  modal({
    title: "Write off food", submit: "Write off", danger: true,
    body: `<div class="note warn">Use this only for food that will not be sold. It is recorded with your name and shows in reports.</div>
      <label>Food<select name="m">${C.map((m) => opt(m.id, `${m.name} (kitchen ${r2(m.kitchenQty || 0)}, counter ${r2(m.posQty || 0)})`)).join("")}</select></label>
      <div class="grid2"><label>From<select name="w"><option value="counter">Counter</option><option value="kitchen">Kitchen</option></select></label><label>Quantity<input name="u" type="number" min="1" step="1"></label></div>
      <label>Reason<select name="r">${WO_REASONS.map((r) => opt(r)).join("")}</select></label><label>Details<input name="d" maxlength="120"></label>`,
    onSubmit: async (f) => {
      const m = menuItem(f.m.value), u = Math.round(num(f.u.value)), w = f.w.value, have = w === "counter" ? m.posQty || 0 : m.kitchenQty || 0;
      if (!(u > 0)) fail("Enter the quantity."); if (u > have) fail(`Only ${r2(have)} in the ${w}.`);
      if (f.r.value === "Other" && !f.d.value.trim()) fail("Explain the reason.");
      const bt = writeBatch(db);
      bt.set(doc(col("writeoffs")), { kind: "writeoff", menuId: m.id, name: m.name, unit: m.unit || "plate", from: w, units: u, value: Math.round(u * m.price), reason: f.r.value + (f.d.value.trim() ? ": " + f.d.value.trim() : ""), ...stamp0() });
      bt.update(doc(db, "menu", m.id), { [w === "counter" ? "posQty" : "kitchenQty"]: increment(-u) });
      await commit(bt); toast("Written off");
    }
  });
}
function countDlg() {
  const C = cooked().filter((m) => (m.posQty || 0) !== 0);
  if (!C.length) return toast("There is no food at the counter to count.", true);
  modal({
    title: "Count food at counter", submit: "Save count", wide: true,
    body: `<p class="mute">Physically count what is left at the counter (for example at closing) and type it. Any difference is recorded as missing or extra, with its value.</p>
      <div class="tw"><table><thead><tr><th>Food</th><th class="n">System says</th><th>You counted</th></tr></thead><tbody>
      ${C.map((m) => `<tr><td>${esc(m.name)}</td><td class="n">${r2(m.posQty)}</td><td><input name="k_${m.id}" type="number" min="0" step="1" aria-label="Counted ${esc(m.name)}" style="max-width:140px"></td></tr>`).join("")}</tbody></table></div>
      <label>Note<input name="n" maxlength="120" placeholder="e.g. Closing count"></label>`,
    onSubmit: async (f) => {
      const bt = writeBatch(db); let n = 0, miss = 0;
      C.forEach((m) => {
        const v = f["k_" + m.id].value; if (v === "") return;
        const counted = Math.round(num(v)), diff = r2((m.posQty || 0) - counted); if (!diff) return;
        n++; if (diff > 0) miss += diff * m.price;
        bt.set(doc(col("writeoffs")), { kind: "count", menuId: m.id, name: m.name, unit: m.unit || "plate", from: "counter", units: diff, value: Math.round(diff * m.price), reason: "Counter count" + (f.n.value.trim() ? ": " + f.n.value.trim() : ""), ...stamp0() });
        bt.update(doc(db, "menu", m.id), { posQty: increment(-diff) });
      });
      if (!n) { toast("Count matches the system. Nothing to change."); return; }
      await commit(bt); toast(miss > 0 ? `Count saved. Missing food worth ${money(miss)} recorded.` : "Count saved.");
    }
  });
}

/* =====================================================================
   INVENTORY
   ===================================================================== */
SHELL.inventory = () => {
  $("#p-inventory").innerHTML = `<div class="ph"><input type="search" id="i-q" placeholder="Search items, e.g. rice, onions, Maggi" style="max-width:380px" aria-label="Search inventory">
    <select id="i-f" style="width:auto" aria-label="Filter"><option value="">All items</option><option value="low">Low or finished</option>${INV_CATS.map((c) => opt(c)).join("")}<option value="hidden">Hidden items</option></select>
    <span class="sp"></span>${can("inventory") || can("purchases") ? '<button class="btn" id="i-add">+ Add item</button>' : ""}</div>
    <div class="kpis" id="i-k"></div><div class="card"><div class="tw" id="i-l"></div></div>`;
  $("#i-q").oninput = RENDER.inventory; $("#i-f").onchange = RENDER.inventory;
  $("#i-add") && ($("#i-add").onclick = () => invDlg());
  $("#i-l").onclick = (e) => { const t = e.target.closest("button"); if (!t) return; const i = inv(t.dataset.id); if (t.dataset.a === "e") invDlg(i); if (t.dataset.a === "c") adjDlg(i); };
};
RENDER.inventory = () => {
  const q = $("#i-q").value.trim().toLowerCase(), f = $("#i-f").value;
  const L = S.inv.filter((i) => (f === "hidden" ? i.active === false : i.active !== false) && (!q || i.name.toLowerCase().includes(q)) && (!f || f === "hidden" || (f === "low" ? isLow(i) : i.cat === f)));
  const act = S.inv.filter((i) => i.active !== false), val = sum(act, (i) => (i.qty || 0) * costUse(i)), low = act.filter(isLow).length;
  $("#i-k").innerHTML = kpi("Items tracked", act.length, "") + kpi("Value in store", money(val), "At last purchase cost") + kpi("Low or finished", low, low ? "Buy soon" : "All fine");
  const ed = can("inventory");
  $("#i-l").innerHTML = L.length ? `<table><thead><tr><th>Item</th><th>Category</th><th>In store</th><th>Alert when at</th><th class="n">Cost</th><th class="n">Value</th><th>Status</th>${ed ? "<th></th>" : ""}</tr></thead><tbody>
    ${L.map((i) => `<tr><td><b>${esc(i.name)}</b>${per(i) > 1 ? `<br><small>1 ${esc(i.unit)} = ${r2(per(i))} ${esc(i.useUnit)}</small>` : ""}</td><td>${esc(i.cat || "")}</td><td><b>${esc(fq(i, i.qty || 0))}</b></td>
      <td>${r2(i.reorder || 0)} ${esc(i.unit)}</td><td class="n">${i.cost ? money(i.cost) + `<br><small>per ${esc(i.unit)}</small>` : "—"}</td><td class="n">${money((i.qty || 0) * costUse(i))}</td>
      <td>${(i.qty || 0) <= 0 ? '<span class="b bad">Finished</span>' : isLow(i) ? '<span class="b warn">Low</span>' : '<span class="b ok">OK</span>'}</td>
      ${ed ? `<td><div class="row"><button class="btn ghost sm" data-a="e" data-id="${i.id}">Edit</button><button class="btn ghost sm" data-a="c" data-id="${i.id}">Count</button></div></td>` : ""}</tr>`).join("")}</tbody></table>` : empty("No items match.");
};
const unitList = () => `<datalist id="units">${UNITS.map((u) => `<option value="${u}">`).join("")}</datalist>`;
function invDlg(i) {
  const n = !i; i = i || { cat: "Food stuff", unit: "bag", useUnit: "", per: 1, reorder: 0, cost: 0 };
  modal({
    title: n ? "Add kitchen or store item" : "Edit " + esc(i.name),
    body: `${unitList()}<label>Item name<input name="n" maxlength="60" value="${esc(i.name || "")}" required placeholder="e.g. Rice, Onions, Maggi"></label>
      <label>Category<select name="c">${INV_CATS.map((c) => opt(c, c, c === i.cat)).join("")}</select></label>
      <div class="grid2"><label>Bought in (unit)<input name="u" list="units" value="${esc(i.unit)}" required placeholder="bag"></label>
      <label>Used in the kitchen by <span class="hint">(smaller unit, optional)</span><input name="uu" list="units" value="${esc(i.useUnit && i.useUnit !== i.unit ? i.useUnit : "")}" placeholder="paint"></label></div>
      <label id="pl">How many <span class="uu">smaller units</span> in 1 <span class="ub">unit</span>?<input name="p" type="number" min="1" step="any" value="${r2(per(i))}"></label>
      <div class="grid2"><label>Warn me when stock falls to (in <span class="ub">unit</span>s)<input name="r" type="number" min="0" step="any" value="${r2(i.reorder || 0)}"></label>
      <label>Cost per <span class="ub">unit</span> (₦)<input name="k" type="number" min="0" step="1" value="${Math.round(i.cost || 0) || ""}"></label></div>
      ${n ? `<label>Quantity in store now (in <span class="ub">unit</span>s)<input name="q" type="number" min="0" step="any" value="0"></label>` : `<p class="hint">To change the quantity, use <b>Count</b> so the change is recorded.</p><label style="display:flex;gap:.6rem;font-weight:400"><input type="checkbox" name="h"${i.active === false ? " checked" : ""}> Hide this item (no longer used)</label>`}`,
    onOpen: (f) => { const up = () => { $$(".ub", f).forEach((e) => (e.textContent = f.u.value || "unit")); $$(".uu", f).forEach((e) => (e.textContent = f.uu.value || "smaller units")); $("#pl").hidden = !f.uu.value.trim() || f.uu.value.trim() === f.u.value.trim(); }; f.u.oninput = up; f.uu.oninput = up; up(); },
    onSubmit: async (f) => {
      const name = f.n.value.trim(), u = f.u.value.trim(); let uu = f.uu.value.trim(), p = num(f.p.value);
      if (!name || !u) fail("Enter the item name and the unit it is bought in.");
      if (!uu || uu === u) { uu = u; p = 1; } if (!(p > 0)) fail("Enter how many smaller units are in one " + u + ".");
      const d = { name, cat: f.c.value, unit: u, useUnit: uu, per: p, reorder: num(f.r.value), cost: Math.round(num(f.k.value)) };
      if (n && S.inv.some((x) => x.name.toLowerCase() === name.toLowerCase())) fail("An item with this name already exists.");
      const bt = writeBatch(db);
      if (n) { const ref = doc(col("inventory")); bt.set(ref, { ...d, qty: r2(num(f.q.value) * p), active: true }); lg(bt, "Added inventory item", `${name} · opening ${num(f.q.value)} ${u}`); }
      else { bt.update(doc(db, "inventory", i.id), { ...d, active: !f.h.checked }); lg(bt, "Edited inventory item", name); }
      await commit(bt); toast("Saved");
    }
  });
}
function adjDlg(i) {
  const two = per(i) > 1 && i.useUnit !== i.unit, cur = i.qty || 0, w = Math.floor(cur / per(i) + 1e-9);
  modal({
    title: "Count " + esc(i.name),
    body: `<p>System says: <b>${esc(fq(i, cur))}</b></p>
      <div class="grid2"><label>Counted: full ${esc(i.unit)}s<input name="a" type="number" min="0" step="any" value="${two ? w : r2(cur)}"></label>
      ${two ? `<label>plus ${esc(i.useUnit)}s<input name="b" type="number" min="0" step="any" value="${r2(cur - w * per(i))}"></label>` : ""}</div>
      <label>Reason<select name="r"><option>Routine stock count</option><option>Damaged or spoilt</option><option>Expired</option><option>Found extra</option><option>Correction of wrong entry</option><option>Other</option></select></label>
      <label>Details<input name="d" maxlength="120"></label><div class="note" id="aj-x"></div>`,
    onOpen: (f) => { const up = () => { const nq = num(f.a.value) * per(i) + (two ? num(f.b.value) : 0), d = r2(nq - cur); $("#aj-x").textContent = d ? `Difference: ${d > 0 ? "+" : ""}${fq(i, d)} (${money(d * costUse(i))})` : "No difference"; }; f.oninput = up; up(); },
    onSubmit: async (f) => {
      const nq = r2(num(f.a.value) * per(i) + (two ? num(f.b.value) : 0)), d = r2(nq - cur);
      if (!d) return toast("No change.");
      if (f.r.value === "Other" && !f.d.value.trim()) fail("Explain the reason.");
      const bt = writeBatch(db), reason = f.r.value + (f.d.value.trim() ? ": " + f.d.value.trim() : "");
      bt.set(doc(col("adjustments")), { invId: i.id, name: i.name, before: cur, after: nq, diff: d, useUnit: useUnit(i), value: Math.round(d * costUse(i)), reason, ...stamp0() });
      bt.update(doc(db, "inventory", i.id), { qty: nq });
      lg(bt, "Stock count changed", `${i.name}: ${fq(i, cur)} → ${fq(i, nq)} · ${reason}`);
      await commit(bt); toast("Count saved");
    }
  });
}

/* =====================================================================
   PURCHASES
   ===================================================================== */
SHELL.purchases = () => {
  $("#p-purchases").innerHTML = `<div class="ph"><p class="mute" id="pu-s"></p><span class="sp"></span><button class="btn" id="pu-n">+ New purchase</button></div>
    <div class="card"><div class="tw" id="pu-l"></div></div>`;
  $("#pu-n").onclick = purDlg;
};
RENDER.purchases = () => {
  $("#pu-s").textContent = `${range().txt} · ${S.pur.length} purchase${S.pur.length === 1 ? "" : "s"} · ${money(sum(S.pur, (p) => p.total))}`;
  $("#pu-l").innerHTML = S.pur.length ? `<table><thead><tr><th>Time</th><th>Supplier</th><th>Items</th><th class="n">Total</th><th>Paid by</th><th>Recorded by</th></tr></thead><tbody>
    ${S.pur.map((p) => `<tr><td>${fShort(p.at)}</td><td><b>${esc(p.supplier || "")}</b></td><td>${esc((p.items || []).map((i) => `${r2(i.qty)} ${i.unit} ${i.name} @ ${money(i.cost)}`).join(", "))}${p.note ? `<br><small>${esc(p.note)}</small>` : ""}</td>
    <td class="n">${money(p.total)}</td><td>${esc(p.method)}</td><td>${esc(p.byName)}</td></tr>`).join("")}</tbody></table>` : empty("No purchases recorded in this period.");
};
const purLine = () => `<div class="ln"><label>Item<select name="pi">${'<option value="">Choose item</option>' + S.inv.filter((i) => i.active !== false).map((i) => opt(i.id, i.name)).join("")}</select></label>
  <label><span class="u">Quantity</span><input name="pq" type="number" min="0" step="any"></label><label><span class="c">Cost each (₦)</span><input name="pc" type="number" min="0" step="1"></label><button type="button" class="rm" aria-label="Remove line">✕</button></div>`;
function purDlg() {
  if (!S.inv.length) return toast("Add inventory items first.", true);
  modal({
    title: "New purchase", submit: "Save purchase", wide: true,
    body: `<div class="grid2"><label>Supplier<input name="s" maxlength="80" required placeholder="e.g. Mama Nkechi, Mile 3 market"></label><label>Paid by<select name="m">${PAYVIA.map((p) => opt(p)).join("")}</select></label></div>
      <div class="lines" id="pls">${purLine()}</div><div><button type="button" class="btn ghost sm" id="pl-a">+ Add another item</button></div>
      <label>Note <span class="hint">(optional)</span><input name="n" maxlength="120"></label><div class="sum"><div class="big"><span>Total</span><span id="pl-t">₦0</span></div></div>
      <p class="hint">Items go into Inventory straight away, and the cost you enter becomes the item's latest cost.</p>`,
    onOpen: (f) => {
      const up = () => {
        let t = 0; $$(".ln", f).forEach((l) => { const i = inv(l.querySelector("select").value), [q, c] = $$("input", l);
          l.querySelector(".u").textContent = i ? `Quantity (${i.unit})` : "Quantity"; l.querySelector(".c").textContent = i ? `Cost per ${i.unit} (₦)` : "Cost each (₦)";
          if (i && c.value === "" && document.activeElement !== c && i.cost) c.value = i.cost; t += num(q.value) * num(c.value); });
        $("#pl-t").textContent = money(t);
      };
      $("#pl-a").onclick = () => { $("#pls").insertAdjacentHTML("beforeend", purLine()); up(); };
      $("#pls").onclick = (e) => { if (e.target.closest(".rm") && $$(".ln", f).length > 1) { e.target.closest(".ln").remove(); up(); } };
      f.oninput = up; f.onchange = up; up();
    },
    onSubmit: async (f) => {
      const sup = f.s.value.trim(); if (!sup) fail("Enter the supplier.");
      const items = $$(".ln", f).map((l) => { const i = inv(l.querySelector("select").value), [q, c] = $$("input", l); return i && num(q.value) > 0 ? { id: i.id, name: i.name, unit: i.unit, qty: r2(num(q.value)), cost: Math.round(num(c.value)), per: per(i) } : null; }).filter(Boolean);
      if (!items.length) fail("Add at least one item with a quantity.");
      const bt = writeBatch(db), total = sum(items, (x) => x.qty * x.cost);
      bt.set(doc(col("purchases")), { supplier: sup, method: f.m.value, items: items.map(({ per: _, ...x }) => ({ ...x, total: Math.round(x.qty * x.cost) })), total: Math.round(total), note: f.n.value.trim(), ...stamp0() });
      items.forEach((x) => bt.update(doc(db, "inventory", x.id), x.cost ? { qty: increment(r2(x.qty * x.per)), cost: x.cost } : { qty: increment(r2(x.qty * x.per)) }));
      await commit(bt); toast("Purchase saved and added to inventory");
    }
  });
}

/* =====================================================================
   EXPENSES
   ===================================================================== */
SHELL.expenses = () => {
  $("#p-expenses").innerHTML = `<div class="ph"><p class="mute" id="ex-s"></p><span class="sp"></span><button class="btn" id="ex-n">+ New expense</button></div>
    <div class="cols"><div class="card"><div class="tw" id="ex-l"></div></div><div class="card"><h2>By category</h2><div id="ex-c"></div></div></div>`;
  $("#ex-n").onclick = () => modal({
    title: "New expense",
    body: `<label>Category<select name="c">${EXP_CATS.map((c) => opt(c)).join("")}</select></label><label>What was it for?<input name="d" maxlength="100" required placeholder="e.g. Refill of 2 gas cylinders"></label>
      <div class="grid2"><label>Amount (₦)<input name="a" type="number" min="1" step="1" required></label><label>Paid by<select name="m">${PAYVIA.map((p) => opt(p)).join("")}</select></label></div>
      <label>Paid to <span class="hint">(optional)</span><input name="t" maxlength="80"></label>`,
    onSubmit: async (f) => {
      const a = Math.round(num(f.a.value)); if (!f.d.value.trim()) fail("Say what the expense was for."); if (!(a > 0)) fail("Enter the amount.");
      const bt = writeBatch(db); bt.set(doc(col("expenses")), { cat: f.c.value, desc: f.d.value.trim(), amount: a, method: f.m.value, payee: f.t.value.trim(), ...stamp0() });
      await commit(bt); toast("Expense saved");
    }
  });
};
RENDER.expenses = () => {
  $("#ex-s").textContent = `${range().txt} · ${S.exp.length} expense${S.exp.length === 1 ? "" : "s"} · ${money(sum(S.exp, (x) => x.amount))}`;
  $("#ex-l").innerHTML = S.exp.length ? `<table><thead><tr><th>Time</th><th>Category</th><th>Details</th><th class="n">Amount</th><th>Paid by</th><th>Recorded by</th></tr></thead><tbody>
    ${S.exp.map((x) => `<tr><td>${fShort(x.at)}</td><td>${esc(x.cat)}</td><td>${esc(x.desc)}${x.payee ? `<br><small>To ${esc(x.payee)}</small>` : ""}</td><td class="n">${money(x.amount)}</td><td>${esc(x.method)}</td><td>${esc(x.byName)}</td></tr>`).join("")}</tbody></table>` : empty("No expenses recorded in this period.");
  $("#ex-c").innerHTML = bars(grp(S.exp, (x) => x.cat, (x) => x.amount));
};

/* =====================================================================
   RECEIVABLES (money customers owe)
   ===================================================================== */
SHELL.receivables = () => {
  $("#p-receivables").innerHTML = `<div class="kpis" id="rv-k"></div><div class="card"><h2>Unpaid sales</h2><div class="tw" id="rv-l"></div></div>
    <div class="card"><h2>Money collected on old debts</h2><p class="mute" id="rv-s" style="margin:-.5rem 0 1rem"></p><div class="tw" id="rv-c"></div></div>`;
  $("#rv-l").onclick = (e) => { const t = e.target.closest("button"); if (!t) return; const o = S.recv.find((x) => x.id === t.dataset.id); if (!o) return; t.dataset.a === "r" ? showReceipt(o) : collectDlg(o); };
};
RENDER.receivables = () => {
  const now = Date.now(), owed = sum(S.recv, (o) => o.balance), old = S.recv.filter((o) => now - o.at > 7 * 864e5);
  $("#rv-k").innerHTML = kpi("Total owed to us", money(owed), S.recv.length + " unpaid sale" + (S.recv.length === 1 ? "" : "s")) + kpi("Older than 7 days", money(sum(old, (o) => o.balance)), old.length + " sale" + (old.length === 1 ? "" : "s")) + kpi("Collected in period", money(sum(S.cols, (c) => c.amount)), range().label);
  $("#rv-l").innerHTML = S.recv.length ? `<table><thead><tr><th>Date</th><th>Customer</th><th>Receipt</th><th class="n">Bill</th><th class="n">Paid</th><th class="n">Owes</th><th>Age</th><th></th></tr></thead><tbody>
    ${S.recv.map((o) => { const d = Math.floor((now - o.at) / 864e5); return `<tr><td>${fShort(o.at)}</td><td><b>${esc(o.customer || "—")}</b>${o.phone ? `<br><a href="tel:${esc(o.phone)}">${esc(o.phone)}</a>` : ""}</td><td>${esc(o.no)}<br><small>Sold by ${esc(o.byName || "")}</small></td>
      <td class="n">${money(o.total)}</td><td class="n">${money(o.paid || 0)}</td><td class="n"><b>${money(o.balance)}</b></td><td>${d > 7 ? `<span class="b bad">${d} days</span>` : d + " day" + (d === 1 ? "" : "s")}</td>
      <td><div class="row"><button class="btn ghost sm" data-a="r" data-id="${o.id}">Receipt</button><button class="btn sm" data-a="c" data-id="${o.id}">Record payment</button></div></td></tr>`; }).join("")}</tbody></table>` : empty("Nobody owes the restaurant money.");
  $("#rv-s").textContent = range().txt;
  $("#rv-c").innerHTML = S.cols.length ? `<table><thead><tr><th>Time</th><th>Customer</th><th>Receipt</th><th class="n">Amount</th><th>Method</th><th>Received by</th></tr></thead><tbody>
    ${S.cols.map((c) => `<tr><td>${fShort(c.at)}</td><td>${esc(c.customer)}</td><td>${esc(c.no)}</td><td class="n">${money(c.amount)}</td><td>${PLAB[c.method] || esc(c.method)}${c.ref ? `<br><small>${esc(c.ref)}</small>` : ""}</td><td>${esc(c.byName)}</td></tr>`).join("")}</tbody></table>` : empty("No debt payments collected in this period.");
};
function collectDlg(o) {
  modal({
    title: "Record payment from " + esc(o.customer || "customer"), submit: "Save payment",
    body: `<div class="sum"><div><span>Receipt</span><span>${esc(o.no)}</span></div><div class="big"><span>Owes</span><span>${money(o.balance)}</span></div></div>
      <div class="grid2"><label>Amount paid (₦)<input name="a" type="number" min="1" max="${o.balance}" step="1" value="${o.balance}"></label>
      <label>Method<select name="m"><option value="cash">Cash</option><option value="pos">POS</option><option value="transfer">Transfer</option></select></label></div>
      <label>Reference <span class="hint">(optional)</span><input name="r" maxlength="40"></label>`,
    onSubmit: async (f) => {
      const a = Math.round(num(f.a.value)); if (!(a > 0)) fail("Enter the amount."); if (a > o.balance) fail("That is more than the customer owes.");
      const bt = writeBatch(db);
      bt.set(doc(col("collections")), { orderId: o.id, no: o.no, customer: o.customer || "", amount: a, method: f.m.value, ref: f.r.value.trim(), ...stamp0() });
      bt.update(doc(db, "orders", o.id), { paid: increment(a), balance: increment(-a), ["pay." + f.m.value]: increment(a) });
      await commit(bt); toast(a === o.balance ? "Debt fully paid" : `Payment saved. ${money(o.balance - a)} still owed.`);
    }
  });
}

/* =====================================================================
   REPORTS
   ===================================================================== */
SHELL.reports = () => {
  $("#p-reports").innerHTML = `<div class="ph noprint"><p class="mute" id="rp-s"></p><span class="sp"></span><button class="btn ghost" id="rp-x">Export sales (CSV)</button><button class="btn" id="rp-p">Print or save as PDF</button></div><div id="rp" style="display:grid;gap:1.5rem"></div>`;
  $("#rp-p").onclick = () => { document.body.classList.add("p-rp"); window.print(); };
  $("#rp-x").onclick = () => { if (!S.built.has("orders")) { SHELL.orders(); S.built.add("orders"); } $("#o-x").click(); };
};
const tbl = (head, rowsA, msg = "Nothing recorded in this period.") => rowsA.length ? `<div class="tw"><table><thead><tr>${head.map((h) => `<th${h.startsWith("#") ? ' class="n"' : ""}>${h.replace(/^#/, "")}</th>`).join("")}</tr></thead><tbody>${rowsA.map((r) => `<tr>${r.map((c, i) => `<td${head[i].startsWith("#") ? ' class="n"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : empty(msg);
RENDER.reports = () => {
  const O = sales(), V = S.orders.filter((o) => o.status === "void"), s = sum(O, (o) => o.total), M = moneyIn();
  const ex = sum(S.exp, (x) => x.amount), pu = sum(S.pur, (x) => x.total), food = sum(S.prod, (p) => p.cost);
  const wo = S.wo.filter((w) => w.kind !== "count"), miss = S.wo.filter((w) => w.kind === "count" && w.units > 0);
  $("#rp-s").textContent = range().txt;
  const cashier = {};
  O.forEach((o) => { const c = cashier[o.byName || "?"] ||= { n: 0, t: 0, cash: 0, pos: 0, transfer: 0, owed: 0, v: 0 }; c.n++; c.t += o.total; c.cash += o.pay?.cash || 0; c.pos += o.pay?.pos || 0; c.transfer += o.pay?.transfer || 0; c.owed += o.balance || 0; });
  V.forEach((o) => { const c = cashier[o.byName || "?"] ||= { n: 0, t: 0, cash: 0, pos: 0, transfer: 0, owed: 0, v: 0 }; c.v++; });
  const items = O.flatMap((o) => o.items || []);
  const recon = S.menu.filter((m) => m.kind === "cooked").map((m) => {
    const ck = sum(S.prod.filter((p) => p.menuId === m.id), (p) => p.units), mv = sum(S.trf.filter((t) => t.menuId === m.id), (t) => t.units);
    const sd = sum(items.filter((i) => i.id === m.id), (i) => i.qty), w = sum(wo.filter((x) => x.menuId === m.id), (x) => x.units), ms = sum(S.wo.filter((x) => x.kind === "count" && x.menuId === m.id), (x) => x.units);
    return { m, ck, mv, sd, w, ms };
  }).filter((r) => r.ck || r.mv || r.sd || r.w || r.ms || r.m.posQty || r.m.kitchenQty);
  $("#rp").innerHTML = `
  <div class="kpis">${kpi("Sales", money(s), O.length + " sales")}${kpi("Money received", money(M.cash + M.pos + M.transfer), `Cash ${money(M.cash)} · POS ${money(M.pos)} · Transfer ${money(M.transfer)}`)}
    ${kpi("Food cost (cooking records)", money(food), "Ingredients used in the kitchen")}${kpi("Expenses", money(ex), "")}${kpi("Gross profit", money(s - food), "Sales − food cost")}${kpi("Net profit (estimate)", money(s - food - ex), "Sales − food cost − expenses")}
    ${kpi("Purchases", money(pu), "Stock bought")}${kpi("Cancelled sales", money(sum(V, (o) => o.total)), V.length + " cancelled")}${kpi("Food written off or missing", money(sum(wo, (w) => w.value) + sum(miss, (w) => w.value)), "Write-offs + count shortages")}</div>
  <div class="card"><h2>Food check: kitchen to counter to sales</h2><p class="mute" style="margin:-.5rem 0 1rem">For each cooked food: what was cooked, moved, sold and written off in this period. "Missing" comes from counter counts.</p>
    ${tbl(["Food", "#Cooked", "#Moved to counter", "#Sold", "#Written off", "#Missing at count", "#Now in kitchen", "#Now at counter"], recon.map((r) => [esc(r.m.name), r2(r.ck), r2(r.mv), r2(r.sd), r2(r.w), r.ms > 0 ? `<span class="b bad">${r2(r.ms)}</span>` : r2(r.ms), r2(r.m.kitchenQty || 0), r2(r.m.posQty || 0)]))}</div>
  <div class="card"><h2>Sales by staff</h2>${tbl(["Staff", "#Sales", "#Total", "#Cash", "#POS", "#Transfer", "#Owed", "#Cancelled"], Object.entries(cashier).sort((a, b) => b[1].t - a[1].t).map(([k, c]) => [esc(k), c.n, money(c.t), money(c.cash), money(c.pos), money(c.transfer), money(c.owed), c.v ? `<span class="b warn">${c.v}</span>` : 0]))}</div>
  <div class="cols"><div class="card"><h2>Best sellers (money)</h2>${bars(grp(items, (i) => i.name, (i) => i.qty * i.price))}</div><div class="card"><h2>Best sellers (quantity)</h2>${bars(grp(items, (i) => i.name, (i) => i.qty), (v) => v + " sold")}</div></div>
  <div class="cols"><div class="card"><h2>Sales by day</h2>${bars(grp(O, (o) => ymd(o.at), (o) => o.total).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => [fDate(atYmd(k)), v]), money, 62)}</div>
    <div class="card"><h2>Sales by order type</h2>${bars(grp(O, (o) => o.type || "Other", (o) => o.total))}<h2 style="margin:1.5rem 0 1rem">Expenses by category</h2>${bars(grp(S.exp, (x) => x.cat, (x) => x.amount))}</div></div>
  <div class="card"><h2>Cancelled sales</h2>${tbl(["Time", "Receipt", "#Amount", "Sold by", "Cancelled by", "Reason"], V.map((o) => [fShort(o.at), esc(o.no), money(o.total), esc(o.byName), esc(o.voidByName || ""), esc(o.voidReason || "")]), "No cancelled sales.")}</div>
  <div class="card"><h2>Food written off or missing</h2>${tbl(["Time", "Food", "#Quantity", "#Value", "Reason", "By"], S.wo.filter((w) => w.units > 0).map((w) => [fShort(w.at), esc(w.name), r2(w.units), money(w.value), esc(w.reason), esc(w.byName)]), "None.")}</div>
  <div class="card"><h2>Inventory count changes</h2>${tbl(["Time", "Item", "Before", "After", "#Value", "Reason", "By"], S.adj.map((a) => { const i = inv(a.invId) || { unit: a.useUnit, per: 1 }; return [fShort(a.at), esc(a.name), esc(fq(i, a.before)), esc(fq(i, a.after)), `<span class="b ${a.diff < 0 ? "bad" : "info"}">${money(a.value)}</span>`, esc(a.reason), esc(a.byName)]; }), "No count changes.")}</div>
  <div class="card"><h2>Purchases by supplier</h2>${bars(grp(S.pur, (p) => p.supplier || "Unknown", (p) => p.total))}</div>`;
};

/* =====================================================================
   ADMIN SETTINGS: staff and permissions, menu and prices, restaurant, activity
   ===================================================================== */
SHELL.admin = () => {
  const tabs = [OWNER && ["staff", "Staff and permissions"], (OWNER || can("prices")) && ["menu", "Menu and prices"], OWNER && ["rest", "Restaurant details"], OWNER && ["log", "Activity log"]].filter(Boolean);
  S.adminTab = tabs[0][0];
  $("#p-admin").innerHTML = `<div class="tabs" role="tablist">${tabs.map((t) => `<button role="tab" data-t="${t[0]}" aria-selected="${t[0] === S.adminTab}">${t[1]}</button>`).join("")}</div><div id="ad"></div>`;
  $("#p-admin .tabs").onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; S.adminTab = b.dataset.t; S.staffDirty = false; $$("#p-admin .tabs button").forEach((x) => x.setAttribute("aria-selected", String(x === b))); adminBuild(); };
  adminBuild();
};
function adminBuild() {
  const t = S.adminTab, ad = $("#ad");
  if (t === "staff") {
    ad.innerHTML = `<div class="note">New staff use <b>Request access</b> on the sign-in screen. Their request appears here. Choose a role, adjust the boxes, then approve. Suspend anyone who leaves; their login stops working immediately.</div><div id="st" style="display:grid;gap:1.5rem;margin-top:1.25rem"></div>`;
    $("#st").addEventListener("change", (e) => {
      const box = e.target.closest(".sbox"); if (!box) return; S.staffDirty = true;
      if (e.target.name === "role") { const r = ROLE[e.target.value]; if (r && r[0] !== "custom") $$("input[name=perm]", box).forEach((c) => (c.checked = r[2].includes(c.value))); }
      else if (e.target.name === "perm") box.querySelector("select[name=role]").value = matchRole(box);
    });
    $("#st").addEventListener("click", staffAct);
  } else if (t === "menu") {
    ad.innerHTML = `<div class="ph" style="margin:1.25rem 0"><input type="search" id="mn-q" placeholder="Search menu" style="max-width:340px" aria-label="Search menu"><span class="sp"></span><button class="btn" id="mn-a">+ Add food or drink</button></div><div class="card"><div class="tw" id="mn-l"></div></div>
      <div class="card" style="margin-top:1.5rem"><h2>Price changes</h2><div class="tw" id="mn-h"></div></div>`;
    $("#mn-a").onclick = () => menuDlg(); $("#mn-q").oninput = RENDER.admin;
    $("#mn-l").onclick = (e) => { const b = e.target.closest("[data-id]"); if (b) menuDlg(menuItem(b.dataset.id)); };
  } else if (t === "rest") {
    const P = S.set || {};
    ad.innerHTML = `<form class="card" id="rs" style="max-width:640px;display:grid;gap:1rem;margin-top:1.25rem" novalidate>
      <label>Restaurant name (shown on receipts and the stamp)<input name="n" maxlength="40" value="${esc(P.name || "Savoria")}"></label>
      <label>Address<input name="a" maxlength="100" value="${esc(P.address || "")}"></label><label>Phone<input name="p" maxlength="30" value="${esc(P.phone || "")}"></label>
      <label>Message at the bottom of receipts<input name="f" maxlength="120" value="${esc(P.footer || "")}"></label>
      <label style="display:flex;gap:.6rem;font-weight:400;align-items:flex-start"><input type="checkbox" name="b"${P.blockSales !== false ? " checked" : ""}> <span><b>Only allow selling what is at the counter.</b> Cooked food must be moved from the kitchen before it can be sold, and drinks must be in Inventory. Strongly recommended to stop theft.</span></label>
      <p class="err" role="alert"></p><div><button class="btn">Save details</button></div></form>`;
    $("#rs").onsubmit = async (e) => {
      e.preventDefault(); const f = e.target; if (!f.n.value.trim()) return (f.querySelector(".err").textContent = "Enter the restaurant name.");
      const bt = writeBatch(db); bt.update(doc(db, "settings", "main"), { name: f.n.value.trim(), address: f.a.value.trim(), phone: f.p.value.trim(), footer: f.f.value.trim(), blockSales: f.b.checked });
      lg(bt, "Changed restaurant details", f.b.checked ? "Sell-only-what-is-at-counter ON" : "Sell-only-what-is-at-counter OFF");
      try { await commit(bt); toast("Details saved"); } catch (x) { f.querySelector(".err").textContent = x.message; }
    };
  } else ad.innerHTML = `<div class="card" style="margin-top:1.25rem"><p class="mute" style="margin-bottom:1rem">The last 300 sensitive actions: approvals, permission changes, price changes, cancelled sales and stock corrections. Entries cannot be edited or deleted by anyone.</p><div class="tw" id="lg-l"></div></div>`;
  RENDER.admin();
}
const matchRole = (box) => { const on = $$("input[name=perm]:checked", box).map((c) => c.value).sort().join(); const r = ROLES.find((x) => x[0] !== "custom" && [...x[2]].sort().join() === on); return r ? r[0] : "custom"; };
function sbox(s) {
  const st = s.status === "active" ? "active" : s.status === "suspended" ? "suspended" : s.status === "removed" ? "removed" : "pending";
  const role = s.role && ROLE[s.role] ? s.role : st === "pending" ? "cashier" : "custom";
  const pm = st === "pending" ? Object.fromEntries(ROLE[role][2].map((p) => [p, true])) : s.perms || {};
  return `<div class="sbox${st === "pending" ? " pend" : ""}" data-id="${s.id}">
    <div class="row"><div class="who sp"><b>${esc(s.name || s.email)}</b><small>${esc(s.email || "")}</small></div>${st === "pending" ? '<span class="b warn">Waiting</span>' : st === "active" ? '<span class="b ok">Active</span>' : st === "suspended" ? '<span class="b bad">Suspended</span>' : '<span class="b grey">Removed</span>'}</div>
    <label>Role<select name="role">${ROLES.map((r) => opt(r[0], r[1], r[0] === role)).join("")}</select></label>
    <fieldset class="perms" style="border:0"><legend class="hint" style="margin-bottom:.3rem">What this person can see and do</legend>
      ${PERMS.map((p) => `<label><input type="checkbox" name="perm" value="${p[0]}"${pm[p[0]] ? " checked" : ""}> <span>${p[1]}${p[2] ? ` <span class="rec">(${p[2]})</span>` : ""}</span></label>`).join("")}</fieldset>
    <div class="row">${st === "pending" ? '<button type="button" class="btn ok sm" data-a="approve">Approve</button><button type="button" class="btn danger sm" data-a="decline">Decline</button>'
      : st === "active" ? '<button type="button" class="btn sm" data-a="save">Save changes</button><button type="button" class="btn danger sm" data-a="suspend">Suspend</button>'
      : '<button type="button" class="btn sm" data-a="reactivate">Give access again</button>' + (st === "suspended" ? '<button type="button" class="btn danger sm" data-a="remove">Remove</button>' : "")}</div>
  </div>`;
}
async function staffAct(e) {
  const b = e.target.closest("button[data-a]"); if (!b) return;
  const box = b.closest(".sbox"), s = S.staff.find((x) => x.id === box.dataset.id); if (!s) return;
  const a = b.dataset.a, role = box.querySelector("select[name=role]").value;
  const perms = Object.fromEntries($$("input[name=perm]:checked", box).map((c) => [c.value, true]));
  const label = s.name || s.email, bt = writeBatch(db), ref = doc(db, "users", s.id);
  if ((a === "approve" || a === "save" || a === "reactivate") && !Object.keys(perms).length) return toast("Tick at least one box for this person.", true);
  if (a === "approve") { bt.update(ref, { status: "active", role, perms, approvedBy: S.u.uid, approvedAt: serverTimestamp() }); lg(bt, "Approved staff", `${label} as ${ROLE[role][1]}: ${Object.keys(perms).join(", ")}`); }
  if (a === "save") { bt.update(ref, { role, perms }); lg(bt, "Changed permissions", `${label} → ${ROLE[role][1]}: ${Object.keys(perms).join(", ")}`); }
  if (a === "reactivate") { bt.update(ref, { status: "active", role, perms }); lg(bt, "Gave access again", label); }
  if (a === "suspend") { if (!confirm(`Suspend ${label}? They will be signed out and cannot use the system until you give access again.`)) return; bt.update(ref, { status: "suspended", suspendedAt: serverTimestamp() }); lg(bt, "Suspended staff", label); }
  if (a === "remove") { if (!confirm(`Remove ${label} from the staff list? Their past sales stay in the records.`)) return; bt.update(ref, { status: "removed" }); lg(bt, "Removed staff", label); }
  if (a === "decline") { if (!confirm(`Decline the request from ${label}?`)) return; bt.update(ref, { status: "removed" }); lg(bt, "Declined access request", label); }
  b.disabled = true;
  try { await commit(bt); S.staffDirty = false; toast("Saved"); RENDER.admin(); } catch (x) { toast(x.message, true); }
  b.disabled = false;
}
RENDER.admin = () => {
  const t = S.adminTab;
  if (t === "staff") {
    if (S.staffDirty) return;
    const L = S.staff.filter((s) => s.id !== S.set?.ownerUid);
    const pend = L.filter((s) => !["active", "suspended", "removed"].includes(s.status));
    const act = L.filter((s) => s.status === "active").sort((a, b) => rank(a.role) - rank(b.role) || (a.name || "").localeCompare(b.name || ""));
    const off = L.filter((s) => s.status === "suspended" || s.status === "removed");
    $("#st").innerHTML = `<section><h2 style="margin-bottom:.8rem">Waiting for approval (${pend.length})</h2>${pend.length ? `<div class="staff">${pend.map(sbox).join("")}</div>` : empty("No new requests.")}</section>
      <section><h2 style="margin-bottom:.8rem">Active staff (${act.length}), from manager down</h2>${act.length ? `<div class="staff">${act.map(sbox).join("")}</div>` : empty("No active staff yet.")}</section>
      ${off.length ? `<section><h2 style="margin-bottom:.8rem">Suspended or removed (${off.length})</h2><div class="staff">${off.map(sbox).join("")}</div></section>` : ""}`;
  } else if (t === "menu") {
    const q = ($("#mn-q")?.value || "").toLowerCase(), L = S.menu.filter((m) => !q || m.name.toLowerCase().includes(q));
    const track = (m) => m.kind === "cooked" ? `Cooked · 1 ${esc(m.container || "cooler")} = ${r2(m.perC || 0)}` : m.kind === "stock" ? `From store: ${esc(inv(m.invId)?.name || "not linked")}` : "Not tracked";
    $("#mn-l").innerHTML = L.length ? `<table><thead><tr><th>Name</th><th>Category</th><th class="n">Price</th><th>Stock tracking</th><th>Status</th><th></th></tr></thead><tbody>
      ${L.map((m) => `<tr><td><b>${esc(m.name)}</b></td><td>${esc(m.cat || "")}</td><td class="n">${money(m.price)}<br><small>per ${esc(m.unit || "plate")}</small></td><td>${track(m)}</td><td>${m.active === false ? '<span class="b grey">Hidden</span>' : '<span class="b ok">On sale</span>'}</td><td><button class="btn ghost sm" data-id="${m.id}">Edit</button></td></tr>`).join("")}</tbody></table>` : empty("No menu items yet.");
    const H = S.logs.filter((l) => l.action === "Price change");
    $("#mn-h").innerHTML = OWNER ? tbl(["Time", "Change", "By"], H.map((l) => [fShort(l.at), esc(l.details), esc(l.byName)]), "No price changes yet.") : empty("Only the owner can see the price history.");
  } else if (t === "log") {
    $("#lg-l").innerHTML = tbl(["Time (WAT)", "Who", "Action", "Details"], S.logs.map((l) => [fShort(l.at), esc(l.byName), `<b>${esc(l.action)}</b>`, esc(l.details)]), "No activity yet.");
  }
};
const recLine = (id = "", q = "") => `<div class="ln"><label>Ingredient<select name="ri">${ingOpts(id)}</select></label><label><span class="u">Amount</span><input name="rq" type="number" min="0" step="any" value="${q}"></label><span class="hint av" style="align-self:center"></span><button type="button" class="rm" aria-label="Remove ingredient">✕</button></div>`;
function menuDlg(m) {
  const n = !m; m = m || { cat: "Rice", unit: "plate", kind: "cooked", container: "cooler", perC: 40, recipe: [], usePer: 1, active: true };
  const cats = [...new Set([...CAT_ORDER, ...S.menu.map((x) => x.cat).filter(Boolean)])];
  modal({
    title: n ? "Add food or drink" : "Edit " + esc(m.name), wide: true,
    body: `<datalist id="cats">${cats.map((c) => `<option value="${esc(c)}">`).join("")}</datalist><datalist id="sell">${SELL_UNITS.map((c) => `<option value="${c}">`).join("")}</datalist><datalist id="cont">${CONTAINERS.map((c) => `<option value="${c}">`).join("")}</datalist>
      <div class="grid2"><label>Name<input name="n" maxlength="50" value="${esc(m.name || "")}" required placeholder="e.g. Jollof rice"></label><label>Category<input name="c" list="cats" maxlength="30" value="${esc(m.cat || "")}"></label></div>
      <div class="grid2"><label>Price (₦)<input name="p" type="number" min="1" step="1" value="${m.price || ""}" required></label><label>Sold per<input name="u" list="sell" maxlength="20" value="${esc(m.unit || "plate")}"></label></div>
      ${!n ? `<div class="note warn">Price changes are recorded with your name, the old price and the new price.</div>` : ""}
      <label>How is it tracked?<select name="k"><option value="cooked"${m.kind === "cooked" ? " selected" : ""}>Cooked in the kitchen (rice, soups, proteins, small chops)</option><option value="stock"${m.kind === "stock" ? " selected" : ""}>Taken straight from the store (bottled drinks, packaged items)</option><option value="none"${m.kind === "none" ? " selected" : ""}>Not tracked</option></select></label>
      <div id="k-c" style="display:grid;gap:1rem">
        <div class="grid2"><label>Cooked food is kept in a<input name="ct" list="cont" maxlength="20" value="${esc(m.container || "cooler")}"></label><label><span id="pc-l">How many per container?</span><input name="pc" type="number" min="1" step="1" value="${m.perC || ""}"></label></div>
        <div><h3>Recipe for 1 <span class="ctn">${esc(m.container || "cooler")}</span></h3><p class="hint">Ingredients used to cook one container. These pre-fill the kitchen's cooking form. Amounts are in each item's kitchen unit (paint, cup, piece…).</p></div>
        <div class="lines" id="rls">${(m.recipe || []).map((r) => recLine(r.inv, r.qty)).join("") || recLine()}</div><div><button type="button" class="btn ghost sm" id="rl-a">+ Add ingredient</button></div>
        <div class="note" id="mx"></div></div>
      <div id="k-s" class="grid2"><label>Store item<select name="si">${'<option value="">Choose item</option>' + S.inv.filter((i) => i.active !== false).map((i) => opt(i.id, i.name, i.id === m.invId)).join("")}</select></label><label><span id="up-l">How many used per sale?</span><input name="up" type="number" min="0.01" step="any" value="${m.usePer || 1}"></label></div>
      <label style="display:flex;gap:.6rem;font-weight:400"><input type="checkbox" name="a"${m.active !== false ? " checked" : ""}> On sale (untick to hide from the Sales screen)</label>`,
    onOpen: (f) => {
      const up = () => {
        $("#k-c").hidden = f.k.value !== "cooked"; $("#k-s").hidden = f.k.value !== "stock";
        $$(".ctn", f).forEach((e) => (e.textContent = f.ct.value || "container"));
        $("#pc-l").textContent = `How many ${f.u.value || "plate"}s does 1 ${f.ct.value || "container"} give?`;
        const si = inv(f.si.value); $("#up-l").textContent = si ? `${useUnit(si)}s used per ${f.u.value || "sale"}` : "How many used per sale?";
        lineRefresh(f);
        const g = num(f.pc.value) * num(f.p.value), c = sum($$("#rls .ln", f), (l) => num(l.querySelector("input").value) * costUse(inv(l.querySelector("select").value)));
        $("#mx").innerHTML = `From 1 ${esc(f.ct.value || "container")}: <b>${r2(num(f.pc.value))} ${esc(f.u.value || "plate")}s × ${money(num(f.p.value))} = ${money(g)}</b>` + (c ? ` · Ingredients ${money(c)} · Gain <b>${money(g - c)}</b>` : " · Add ingredient costs in Inventory to see the gain.");
      };
      $("#rl-a").onclick = () => { $("#rls").insertAdjacentHTML("beforeend", recLine()); up(); };
      $("#rls").onclick = (e) => { if (e.target.closest(".rm")) { e.target.closest(".ln").remove(); up(); } };
      f.oninput = up; f.onchange = up; up();
    },
    onSubmit: async (f) => {
      const name = f.n.value.trim(), price = Math.round(num(f.p.value)), kind = f.k.value;
      if (!name || !(price > 0)) fail("Enter a name and a price.");
      if (S.menu.some((x) => x.id !== m.id && x.name.toLowerCase() === name.toLowerCase())) fail("Another item already has this name.");
      const d = { name, cat: f.c.value.trim() || "Other", price, unit: f.u.value.trim() || "plate", kind, active: f.a.checked };
      if (kind === "cooked") {
        if (!(num(f.pc.value) > 0)) fail("Enter how many one container gives.");
        d.container = f.ct.value.trim() || "cooler"; d.perC = num(f.pc.value);
        d.recipe = $$("#rls .ln", f).map((l) => ({ inv: l.querySelector("select").value, qty: r2(num(l.querySelector("input").value)) })).filter((r) => r.inv && r.qty > 0);
      }
      if (kind === "stock") { if (!f.si.value) fail("Choose the store item this is taken from."); d.invId = f.si.value; d.usePer = num(f.up.value) || 1; }
      const bt = writeBatch(db);
      if (n) { bt.set(doc(col("menu")), { ...d, posQty: 0, kitchenQty: 0 }); lg(bt, "Added menu item", `${name} at ${money(price)}`); }
      else {
        bt.update(doc(db, "menu", m.id), d);
        if (price !== m.price) lg(bt, "Price change", `${name}: ${money(m.price)} → ${money(price)}`);
        else lg(bt, "Edited menu item", name);
      }
      await commit(bt); toast("Saved");
    }
  });
}

/* ---------- Install on phone or computer ---------- */
let ipr = null;
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ipr = e; if (!standalone) $("#inst").hidden = false; });
if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) $("#inst").hidden = false;
$("#inst").onclick = async () => { if (ipr) { ipr.prompt(); ipr = null; $("#inst").hidden = true; } else alert("On iPhone or iPad: open this page in Safari, tap the Share button, then “Add to Home Screen”."); };
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { }));
addEventListener("resize", () => { if (S.page === "sales") $("#c-close") && ($("#c-close").hidden = innerWidth > 1100); });

/* =====================================================================
   SAMPLE DATA for first setup (all editable)
   ===================================================================== */
async function seed() {
  // key, name, category, bought-in unit, kitchen unit, kitchen units per bought unit, alert level
  const I = [
    ["rice", "Rice (long grain)", "Food stuff", "bag", "paint", 12, 2], ["basmati", "Basmati rice", "Food stuff", "bag", "paint", 6, 1], ["ofada", "Ofada rice", "Food stuff", "bag", "paint", 12, 1],
    ["spag", "Spaghetti", "Food stuff", "carton", "pack", 20, 1], ["beans", "Beans", "Food stuff", "bag", "paint", 12, 1], ["garri", "Garri", "Food stuff", "bag", "paint", 12, 1],
    ["semo", "Semovita", "Food stuff", "carton", "pack", 10, 1], ["poundo", "Pounded yam flour", "Food stuff", "carton", "pack", 10, 1], ["flour", "Flour", "Food stuff", "bag", "paint", 12, 1],
    ["egusi", "Egusi", "Food stuff", "paint", "cup", 16, 1], ["ogbono", "Ogbono", "Food stuff", "paint", "cup", 16, 1],
    ["vegoil", "Vegetable oil", "Oil", "jerrycan (25L)", "litre", 25, 1], ["palmoil", "Palm oil", "Oil", "jerrycan (25L)", "litre", 25, 1],
    ["tomato", "Fresh tomatoes", "Vegetables", "basket", "paint", 4, 1], ["pepper", "Fresh pepper", "Vegetables", "basket", "paint", 4, 1], ["onion", "Onions", "Vegetables", "bag", "paint", 12, 1],
    ["okra", "Okra", "Vegetables", "basket", "paint", 4, 1], ["ugwu", "Ugwu (pumpkin leaf)", "Vegetables", "bundle", "bundle", 1, 5], ["plantain", "Plantain", "Vegetables", "bunch", "finger", 15, 2],
    ["tpaste", "Tomato paste", "Spices & seasoning", "carton", "sachet", 50, 1], ["salt", "Salt", "Spices & seasoning", "bag", "cup", 100, 1], ["maggi", "Maggi / seasoning cubes", "Spices & seasoning", "pack", "cube", 100, 2],
    ["curry", "Curry", "Spices & seasoning", "carton", "sachet", 50, 1], ["thyme", "Thyme", "Spices & seasoning", "carton", "sachet", 50, 1], ["crayfish", "Crayfish", "Spices & seasoning", "paint", "cup", 16, 1],
    ["chicken", "Chicken", "Protein", "carton", "piece", 40, 1], ["turkey", "Turkey", "Protein", "carton", "piece", 30, 1], ["beef", "Beef", "Protein", "kg", "kg", 1, 5],
    ["goat", "Goat meat", "Protein", "kg", "kg", 1, 5], ["fish", "Croaker fish", "Protein", "carton", "fish", 20, 1], ["catfish", "Catfish", "Protein", "kg", "kg", 1, 3],
    ["gas", "Cooking gas", "Gas & others", "cylinder (12.5kg)", "kg", 12.5, 1], ["packs", "Takeaway packs", "Packaging", "carton", "piece", 200, 1],
    ["water", "Table water (75cl)", "Drinks", "pack", "bottle", 12, 3], ["coke", "Coca-Cola (50cl)", "Drinks", "pack", "bottle", 12, 2], ["fanta", "Fanta (50cl)", "Drinks", "pack", "bottle", 12, 2],
    ["sprite", "Sprite (50cl)", "Drinks", "pack", "bottle", 12, 2], ["malt", "Maltina", "Drinks", "pack", "can", 24, 1], ["juice", "Chivita juice (1L)", "Drinks", "carton", "pack", 10, 1],
    ["yog", "Hollandia yoghurt", "Drinks", "carton", "bottle", 12, 1], ["heineken", "Heineken", "Drinks", "crate", "bottle", 12, 1], ["guinness", "Guinness stout", "Drinks", "crate", "bottle", 12, 1]
  ];
  const ids = {}, bt = writeBatch(db);
  I.forEach(([k, name, cat, unit, uu, p, r]) => { const ref = doc(col("inventory")); ids[k] = ref.id; bt.set(ref, { name, cat, unit, useUnit: uu, per: p, reorder: r, cost: 0, qty: 0, active: true }); });
  const R = (o) => Object.entries(o).map(([k, q]) => ({ inv: ids[k], qty: q }));
  // name, category, price, sold per, kind, container, per container, recipe (per container) or store item
  const M = [
    ["Jollof rice", "Rice", 3000, "plate", "cooked", "cooler", 50, { rice: 2, vegoil: 1.5, tpaste: 4, tomato: 0.5, pepper: 0.3, onion: 0.3, maggi: 10, curry: 1, thyme: 1, salt: 1 }],
    ["Fried rice", "Rice", 3200, "plate", "cooked", "cooler", 50, { rice: 2, vegoil: 1, onion: 0.2, maggi: 10, curry: 2, thyme: 1, salt: 1 }],
    ["Basmati jollof rice", "Rice", 4500, "plate", "cooked", "cooler", 40, { basmati: 2, vegoil: 1.5, tpaste: 4, tomato: 0.5, pepper: 0.3, onion: 0.3, maggi: 10, salt: 1 }],
    ["White rice and stew", "Rice", 2500, "plate", "cooked", "cooler", 50, { rice: 2, tomato: 0.5, pepper: 0.3, vegoil: 1, onion: 0.2, maggi: 6 }],
    ["Ofada rice and ayamase", "Rice", 4500, "plate", "cooked", "cooler", 40, { ofada: 2, palmoil: 1.5, pepper: 0.5, onion: 0.2 }],
    ["Coconut rice", "Rice", 3500, "plate", "cooked", "cooler", 45, { rice: 2, vegoil: 1, maggi: 8 }],
    ["Native jollof (palm oil rice)", "Rice", 3500, "plate", "cooked", "cooler", 45, { rice: 2, palmoil: 1.5, crayfish: 2, pepper: 0.3 }],
    ["Jollof spaghetti", "Pasta", 2500, "plate", "cooked", "pot", 30, { spag: 6, vegoil: 0.5, tpaste: 2 }],
    ["Pounded yam and egusi", "Swallow & soups", 5000, "plate", "cooked", "pot", 25, { poundo: 4, egusi: 6, palmoil: 1, crayfish: 2, ugwu: 3 }],
    ["Amala and ewedu", "Swallow & soups", 4000, "plate", "cooked", "pot", 25, {}],
    ["Eba and okra soup", "Swallow & soups", 3500, "plate", "cooked", "pot", 25, { garri: 2, okra: 1, palmoil: 0.5 }],
    ["Semo and ogbono soup", "Swallow & soups", 3500, "plate", "cooked", "pot", 25, { semo: 4, ogbono: 4, palmoil: 0.5 }],
    ["Fufu and oha soup", "Swallow & soups", 4500, "plate", "cooked", "pot", 25, {}],
    ["Afang soup and garri", "Swallow & soups", 5000, "plate", "cooked", "pot", 25, { garri: 2 }],
    ["Fried chicken", "Proteins", 3500, "piece", "cooked", "tray", 40, { chicken: 40, vegoil: 2 }],
    ["Peppered turkey", "Proteins", 5000, "piece", "cooked", "tray", 30, { turkey: 30, pepper: 0.3 }],
    ["Goat meat", "Proteins", 2500, "piece", "cooked", "pot", 40, { goat: 4 }],
    ["Beef", "Proteins", 1500, "piece", "cooked", "pot", 50, { beef: 4 }],
    ["Fried croaker fish", "Proteins", 6000, "fish", "cooked", "tray", 20, { fish: 20, vegoil: 2 }],
    ["Goat meat pepper soup", "Proteins", 5000, "bowl", "cooked", "pot", 20, { goat: 4 }],
    ["Catfish pepper soup", "Proteins", 7500, "bowl", "cooked", "pot", 10, { catfish: 5 }],
    ["Suya", "Proteins", 3000, "portion", "cooked", "tray", 20, { beef: 3 }],
    ["Dodo (fried plantain)", "Sides & small chops", 1000, "portion", "cooked", "tray", 30, { plantain: 30, vegoil: 1 }],
    ["Moi moi", "Sides & small chops", 1000, "wrap", "cooked", "pot", 40, { beans: 1, vegoil: 0.5 }],
    ["Coleslaw", "Sides & small chops", 800, "portion", "cooked", "bowl", 20, {}],
    ["Meat pie", "Sides & small chops", 1500, "piece", "cooked", "tray", 30, { flour: 1 }],
    ["Chicken pie", "Sides & small chops", 1800, "piece", "cooked", "tray", 30, { flour: 1 }],
    ["Sausage roll", "Sides & small chops", 1200, "piece", "cooked", "tray", 30, { flour: 1 }],
    ["Puff puff", "Sides & small chops", 800, "portion", "cooked", "tray", 30, { flour: 1 }],
    ["Small chops platter", "Sides & small chops", 4000, "platter", "cooked", "tray", 10, {}],
    ["Zobo", "Drinks", 1000, "cup", "cooked", "bucket", 30, {}],
    ["Chapman", "Drinks", 3000, "glass", "none"],
    ["Table water", "Drinks", 500, "bottle", "stock", "water"], ["Coca-Cola", "Drinks", 700, "bottle", "stock", "coke"], ["Fanta", "Drinks", 700, "bottle", "stock", "fanta"],
    ["Sprite", "Drinks", 700, "bottle", "stock", "sprite"], ["Maltina", "Drinks", 800, "can", "stock", "malt"], ["Chivita juice (1L)", "Drinks", 2000, "pack", "stock", "juice"],
    ["Hollandia yoghurt", "Drinks", 1500, "bottle", "stock", "yog"], ["Heineken", "Drinks", 1500, "bottle", "stock", "heineken"], ["Guinness stout", "Drinks", 1500, "bottle", "stock", "guinness"]
  ];
  M.forEach(([name, cat, price, unit, kind, a, b, c]) => {
    const d = { name, cat, price, unit, kind, active: true, posQty: 0, kitchenQty: 0 };
    if (kind === "cooked") Object.assign(d, { container: a, perC: b, recipe: R(c || {}) });
    if (kind === "stock") Object.assign(d, { invId: ids[a], usePer: 1 });
    bt.set(doc(col("menu")), d);
  });
  await bt.commit();
}
