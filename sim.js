// One-off "business day" runner for testing. Uses the real screens: it opens each form, fills it in and presses Save,
// exactly like staff would. Only the owner can start it, and only with ?simday=1 in the address.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const set = (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); };
const pick = (sel, re) => { const o = [...sel.options].find((x) => re.test(x.text)); if (!o) return false; set(sel, o.value); return true; };
const money = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const choice = (a) => a[Math.floor(rnd() * a.length)];
const LOG = []; window.__simlog = LOG;
function panel() {
  let p = $("#simp"); if (!p) { document.body.insertAdjacentHTML("beforeend", '<div id="simp" role="log" aria-live="polite" style="position:fixed;right:12px;bottom:12px;z-index:3000;width:min(420px,92vw);max-height:45vh;overflow:auto;background:#0B1B3F;color:#fff;border-radius:12px;padding:12px 14px;font:13px/1.45 Inter,Arial;box-shadow:0 10px 30px rgba(0,0,0,.4)"></div>'); p = $("#simp"); }
  p.innerHTML = "<b>Business day simulation</b><br>" + LOG.slice(-14).map((x) => x.replace(/</g, "&lt;")).join("<br>"); p.scrollTop = 1e6;
}
const say = (t) => { LOG.push(t); console.log("[sim]", t); panel(); };
async function waitFor(fn, t = 12000) { const e = Date.now() + t; while (Date.now() < e) { const v = fn(); if (v) return v; await sleep(150); } return null; }
async function go(p) { if (location.hash !== "#" + p) { location.hash = "#" + p; await sleep(900); } else await sleep(300); }
async function branch(name) { const s = $("#b-sel"); const o = [...s.options].find((x) => x.text === name); if (!o) throw new Error("No branch " + name); if (s.value !== o.value) { set(s, o.value); await sleep(2500); } }
const dlgOpen = () => $("#dlg").open;
// Press Save in the open form; wait until it closes (saved) or shows an error
async function save() { const b = $("#dlg [data-ok]"); b.click(); const r = await waitFor(() => (!dlgOpen() ? "ok" : $("#dlg .err")?.textContent.trim() || null), 15000); return r === "ok" ? "" : r || "timed out"; }
const closeDlg = async () => { if (dlgOpen()) { $("#dlg [data-close]")?.click() || $("#dlg").close(); await sleep(300); if (dlgOpen()) $("#dlg").close(); } };
async function open(btnSel) { const b = await waitFor(() => $(btnSel)); if (!b) throw new Error("No button " + btnSel); b.click(); return waitFor(() => dlgOpen() && $("#dlg form, #dlg"), 5000); }

// ---- steps ----
async function moveStock(lines) {
  await go("inventory"); await open("#i-mv"); await sleep(300);
  let k = 0, done = [];
  for (const [re, q, fr, to] of lines) {
    if (k) { $("#mv-a").click(); await sleep(200); }
    const L = $$("#mvs .ln").at(-1);
    if (!pick(L.querySelector("[name=i]"), re)) { if (k) L.querySelector(".rm").click(); continue; }
    await sleep(150); set(L.querySelector("[name=q]"), q); set(L.querySelector("[name=fr]"), fr); set(L.querySelector("[name=to]"), to);
    done.push(`${L.querySelector("[name=i] option:checked").text} ${q} ${L.querySelector("[name=u] option:checked")?.text || ""} ${fr}→${to}`); k++;
  }
  $("#dlg [name=n]") && set($("#dlg [name=n]"), "Morning set-up: chill drinks, bring protein for cooking");
  const e = await save(); say(e ? "Move stock: " + e : "Moved: " + done.join("; ")); if (e) await closeDlg();
}
async function cook(want) {
  await go("kitchen"); const made = [];
  for (const [re, c] of want) {
    await open("#k-cook"); await sleep(400);
    const s = $("#dlg .ckf [name=m]"); if (!pick(s, re)) { await closeDlg(); continue; }
    await sleep(300); const ci = $("#dlg .ckf [name=c]"); set(ci, c); await sleep(300);
    const e = await save(); if (e) { say(`Cook ${s.options[s.selectedIndex].text}: skipped (${e.slice(0, 90)})`); await closeDlg(); } else made.push(`${s.options[s.selectedIndex].text} × ${c}`);
    await sleep(500);
  }
  say("Cooked: " + (made.join(", ") || "nothing"));
}
async function toCounter(maxEach, receiver) {
  await go("kitchen"); await open("#k-move"); await sleep(400);
  const first = $("#dlg .mvl [name=m]"); const all = [...first.options].map((o) => [o.value, +(o.text.match(/\(([\d.]+) in kitchen/) || [])[1] || 0]).filter((x) => x[1] > 0);
  let k = 0; const sent = [];
  for (const [id, have] of all) {
    if (k) { $("#mv-a").click(); await sleep(200); }
    const L = $$("#mvs .mvl").at(-1); set(L.querySelector("[name=m]"), id); await sleep(100);
    const u = Math.min(maxEach, Math.floor(have)); if (u < 1) { L.querySelector(".mv-rm")?.click(); continue; }
    set(L.querySelector("[name=u]"), u); sent.push(`${L.querySelector("[name=m] option:checked").text.replace(/ \(.*/, "")} ${u}`); k++;
  }
  set($("#dlg [name=r]"), receiver);
  const e = await save(); say(e ? "Send to counter: " + e : `Sent to counter (received by ${receiver}): ` + sent.join(", ")); if (e) await closeDlg();
}
async function openTill(f) {
  await go("sales"); await sleep(600);
  if ($("#t-open")) { await open("#t-open"); set($("#dlg [name=f]"), f); const e = await save(); say(e ? "Open till: " + e : `Till opened with ${money(f)} starting cash`); }
  else say("Till already open");
}
const NAMES = ["Chioma", "Emeka", "Tunde", "Ngozi", "Kelechi", "Amaka", "Bayo", "Ifeoma", "Uche", "Zainab", "Femi", "Adaeze", "Obinna", "Halima", "Chidi", "Funke", "Ebuka", "Blessing"];
async function sale(n) {
  await go("sales"); await sleep(400);
  // The menu redraws after every tap, so look the buttons up again each time
  const ids = (re) => $$(".food:not([disabled])").filter((b) => re.test(b.textContent)).map((b) => b.dataset.id);
  const tap = async (id) => { const b = $(`.food[data-id="${id}"]:not([disabled])`); if (b) { b.click(); await sleep(250); } };
  const cookedB = ids(/left at counter/), drinks = ids(/in (store|fridge)/);
  if (!cookedB.length) { say("No food left at the counter"); return null; }
  const r = rnd(), type = r < 0.5 ? "eatin" : r < 0.83 ? "takeaway" : "delivery";
  const k = 1 + Math.floor(rnd() * 3);
  for (let i = 0; i < k; i++) await tap(choice(cookedB));
  if (drinks.length && rnd() < 0.65) { await tap(choice(drinks)); if (rnd() < 0.3) await tap(choice(drinks)); }
  $(`#cart [data-ot=${type}]`).click(); await sleep(200);
  let dby = "";
  if (type === "delivery") { dby = choice(["Own rider", "Own rider", "Chowdeck", "Glovo"]); $(`#cart [data-dby="${dby}"]`).click(); await sleep(200); }
  $("#c-pay").click(); await waitFor(() => dlgOpen()); await sleep(300);
  const tot = +($("#dlg .sum .big span:last-child").textContent.replace(/[^\d]/g, ""));
  const pr = rnd(), meth = dby && dby !== "Own rider" ? "transfer" : pr < 0.42 ? "cash" : pr < 0.75 ? "transfer" : pr < 0.93 ? "pos" : "cash_tr";
  const radio = $(`#dlg input[name=method][value=${meth}]`); radio.checked = true; radio.dispatchEvent(new Event("change", { bubbles: true })); await sleep(150);
  if (meth === "cash") set($("#dlg [name=cash]"), Math.ceil(tot / 1000) * 1000 + (rnd() < 0.3 ? 1000 : 0));
  if (meth === "cash_tr") { const c = Math.min(tot, 2000); set($("#dlg [name=cash]"), c); }
  if (meth !== "cash") set($("#dlg [name=ref]"), dby && dby !== "Own rider" ? `${dby.toUpperCase().slice(0, 3)}-${10000 + Math.floor(rnd() * 89999)}` : meth === "pos" ? "POS " + (100000 + Math.floor(rnd() * 899999)) : "");
  const nm = type === "eatin" && rnd() < 0.5 ? "" : NAMES[(n * 5 + 3) % NAMES.length];
  set($("#dlg [name=cn]"), nm);
  if (type === "delivery") { set($("#dlg [name=ph]"), "080" + (30000000 + Math.floor(rnd() * 9999999))); set($("#dlg [name=ad]"), choice(["12 Ogui Road", "4 Wetheral Road", "7 Douglas Road", "21 Aba Road", "3 Okigwe Road", "15 Rumuola Road"])); }
  if (rnd() < 0.2) set($("#dlg [name=note]"), choice(["No pepper", "Extra plantain please", "Table 4", "Less salt"]));
  const e = await save(); if (e) { say(`Sale ${n}: ${e}`); await closeDlg(); return null; }
  await waitFor(() => $("#d-rcpt").open, 5000); const head = $("#rc .tk")?.innerText.replace(/\s+/g, " ") || ""; $("#d-rcpt").close();
  say(`Sale ${n}: ${head} · ${money(tot)} · ${meth}${nm ? " · " + nm : ""}`); return { type, tot };
}
async function handOver(leaveReady = 1, leavePrep = 1) {
  await go("collect"); await sleep(800);
  // Stop if a press does not move the order on (for example if the new security rules are not published yet)
  let p = $$("#cl-p [data-k=ready]"), n = 0, guard = 0;
  while (p.length > leavePrep && guard++ < 40) { const was = p.length; p[0].click(); await sleep(1500); p = $$("#cl-p [data-k=ready]"); if (p.length >= was) { say("Waiting orders: Ready was not saved. Publish the new security rules in Firebase."); return; } n++; }
  let r = $$("#cl-r [data-k=served]"), c = 0;
  while (r.length > leaveReady && guard++ < 80) { const was = r.length; r[0].click(); await sleep(1500); r = $$("#cl-r [data-k=served]"); if (r.length >= was) { say("Waiting orders: Collected was not saved."); return; } c++; }
  say(`Waiting orders: ${n} called Ready, ${c} collected; left ${$$("#cl-r .tk2").length} ready and ${$$("#cl-p .tk2").length} being prepared`);
}
async function expense(cat, d, a, how = "cash", payee = "", part) {
  await go("expenses"); await open("#ex-n"); await sleep(300);
  set($("#dlg [name=c]"), cat); set($("#dlg [name=d]"), d); set($("#dlg [name=a]"), a);
  const r = $(`#dlg [data-pm][value=${how}]`); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); await sleep(150);
  if (part != null) set($("#dlg [name=p1]"), part);
  if (payee) set($("#dlg [name=t]"), payee);
  const e = await save(); say(e ? "Expense: " + e : `Expense: ${d} ${money(a)} (${how}${part != null ? ", paid " + money(part) + " now" : ""})`); if (e) await closeDlg();
}
async function purchase(sup, ph, lines, paidNow, how = "cash") {
  await go("purchases"); await open("#pu-n"); await sleep(400);
  const S = $("#dlg .sup"); set(S.querySelector("[name=s]"), sup); set(S.querySelector("[name=ph]"), ph);
  let k = 0; const got = [];
  for (const [re, q] of lines) {
    if (k) { S.querySelector("[data-addln]").click(); await sleep(200); }
    const L = $$(".lines .ln", S).at(-1); if (!pick(L.querySelector("[name=pi]"), re)) continue;
    await sleep(250); set(L.querySelector("[name=pq]"), q); got.push(`${q} ${L.querySelector("[name=pu] option:checked")?.text} ${L.querySelector("[name=pi] option:checked").text} @ ${money(L.querySelector("[name=pc]").value)}`); k++;
  }
  const r = S.querySelector(`[data-pm][value=${how}]`); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); await sleep(200);
  const tot = $("#pl-t").textContent, T = +tot.replace(/[^\d]/g, ""); paidNow = Math.min(T, Math.round(T * paidNow / 1000) * 1000);   // pay part now, the rest is owed
  set(S.querySelector("[name=p1]"), paidNow); await sleep(200);
  const e = await save();
  say(e ? "Purchase: " + e : `Purchase from ${sup}: ${got.join(", ")} · total ${tot}, paid ${money(paidNow)} now${T > paidNow ? `, ${money(T - paidNow)} owed to the supplier` : ""}`); if (e) await closeDlg();
}
async function owedToUs(n, ph, d, a) {
  await go("debts"); await sleep(400); $('#p-debts .tabs [data-t=in]').click(); await sleep(300);
  await open("#db-a"); set($("#dlg [name=n]"), n); set($("#dlg [name=ph]"), ph); set($("#dlg [name=d]"), d); set($("#dlg [name=a]"), a);
  const e = await save(); say(e ? "Debt: " + e : `Owed to us: ${n} ${money(a)} (${d})`); if (e) await closeDlg();
}
async function writeOff(u, reason, d) {
  await go("kitchen"); await open("#k-wo"); await sleep(300);
  const s = $("#dlg [name=m]"); const o = [...s.options].find((x) => +(x.text.match(/counter ([\d.]+)/) || [])[1] >= u); if (!o) { await closeDlg(); return; }
  set(s, o.value); set($("#dlg [name=w]"), "counter"); set($("#dlg [name=u]"), u); set($("#dlg [name=r]"), reason); set($("#dlg [name=d]"), d);
  const e = await save(); say(e ? "Write-off: " + e : `Written off: ${u} × ${o.text.replace(/ \(.*/, "")} (${reason})`); if (e) await closeDlg();
}
async function cancelLast(reason, d) {
  await go("orders"); await sleep(800);
  const b = $$("#o-l [data-a=v]")[1] || $$("#o-l [data-a=v]")[0]; if (!b) return; const row = b.closest("tr").innerText.split("\n")[0];
  b.click(); await waitFor(() => dlgOpen()); set($("#dlg [name=r]"), reason); set($("#dlg [name=d]"), d);
  const e = await save(); say(e ? "Cancel: " + e : `Cancelled sale ${row} (${reason})`); if (e) await closeDlg();
}
async function closeTill(short, note) {
  await go("sales"); await sleep(600); if (!$("#t-close")) return say("No open till to close");
  await open("#t-close"); await sleep(1500);
  ["c", "p", "t"].forEach((k) => set($(`#dlg [name=${k}]`), 0)); await sleep(300);
  const cells = $$("#tc-x tbody tr").map((tr) => +tr.children[1].textContent.replace(/[^\d]/g, ""));
  set($("#dlg [name=c]"), cells[0] - short); set($("#dlg [name=p]"), cells[1]); set($("#dlg [name=t]"), cells[2]);
  if (short) set($("#dlg [name=n]"), note);
  const e = await save(); say(e ? "Close till: " + e : `Till closed: cash ${money(cells[0] - short)} counted (expected ${money(cells[0])}), POS ${money(cells[1])}, transfer ${money(cells[2])}`); if (e) await closeDlg();
}

async function day(cfg) {
  say(`=== ${cfg.name} ===`); await branch(cfg.name);
  await moveStock(cfg.moves);
  await cook(cfg.cook);
  await toCounter(cfg.send, cfg.receiver);
  await openTill(cfg.float);
  for (let n = 1; n <= cfg.sales; n++) { await sale(n); if (n === Math.ceil(cfg.sales / 2)) await handOver(0, 0); }
  await handOver(1, 1);
  await writeOff(2, cfg.wo[0], cfg.wo[1]);
  await cancelLast("Customer changed their mind", "Left before food was served; refunded");
  for (const x of cfg.exp) await expense(...x);
  await purchase(...cfg.pur);
  await owedToUs(...cfg.owe);
  await closeTill(cfg.short, cfg.shortNote);
}
export async function run() {
  if (sessionStorage.getItem("simdone")) return; sessionStorage.setItem("simdone", "1");
  await sleep(2500); say("Starting. Please don't touch the screen until it says Finished.");
  const drinks = [[/^coca-cola/i, 12, "store", "fridge"], [/^fanta/i, 12, "store", "fridge"], [/^table water/i, 12, "store", "fridge"], [/^maltina/i, 12, "store", "fridge"], [/^heineken/i, 12, "store", "fridge"]];
  try {
    await day({ name: "Owerri Branch", float: 20000, receiver: "Chinemerem", send: 60, sales: 30, short: 500, shortNote: "₦500 short: change given twice to one customer",
      moves: [...drinks, [/^chicken$/i, 20, "freezer", "kitchen"], [/^beef$/i, 3, "freezer", "kitchen"]],
      cook: [[/fried rice/i, 1], [/^beans|porridge/i, 1], [/plantain/i, 1]],
      wo: ["Burnt or badly cooked", "Bottom of the pot burnt"],
      exp: [["Diesel / fuel", "Diesel for generator (25 litres)", 25000, "cash"], ["Transport & logistics", "Keke to Relief market", 3000, "cash"]],
      pur: ["Mama Nkechi (test), Relief market", "08000000103", [[/^fresh tomatoes/i, 1], [/^fresh pepper/i, 1], [/^onions?/i, 1]], 0.6, "cash"],
      owe: ["Mr Obinna (test)", "08000000104", "Office lunch for 6 staff, pays Friday", 18000] });
    await day({ name: "Main branch", float: 30000, receiver: "Head cashier", send: 70, sales: 40, short: 0, shortNote: "",
      moves: [...drinks, [/^chicken$/i, 30, "freezer", "kitchen"], [/^croaker/i, 8, "freezer", "kitchen"]],
      cook: [[/^jollof rice$/i, 1], [/^fried rice$/i, 1], [/fried chicken/i, 1], [/plantain/i, 1]],
      wo: ["Staff meal", "Lunch for 2 kitchen staff"],
      exp: [["Salaries & wages", "Daily pay: 2 kitchen helpers", 10000, "cash"], ["Electricity", "Prepaid electricity token", 20000, "transfer"], ["Repairs & maintenance", "Freezer repair (Mr Sunday)", 15000, "cash", "Mr Sunday (test) technician", 5000]],
      pur: ["Mile 1 Market (test) – Iya Bisi", "08000000105", [[/^rice|long grain/i, 2], [/^vegetable oil|groundnut oil/i, 1]], 0.5, "transfer"],
      owe: ["Pastor Ken (test) – church event", "08000000106", "20 packs of jollof for church event, balance due Sunday", 35000] });
    await branch("All branches"); await go("reports");
    say("Finished. Open Financial reports, Dashboard and Sales history to see the day.");
  } catch (e) { say("Stopped: " + e.message); console.error(e); }
}
