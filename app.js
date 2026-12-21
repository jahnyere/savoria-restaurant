// Savoria Restaurant Management — all app logic in one file.
// Built by Janero Technologies Limited.
// Security is enforced by Firebase Authentication plus the Firestore rules in firestore.rules.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, updateProfile, sendEmailVerification, reload }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, getDoc, getDocs, setDoc, updateDoc,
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

const SIG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJIAAABmCAYAAAAgeMiBAAAUzElEQVR4Xu3d144zT5kG8CLnnHPOYUEIEQQCJA65lr2qPeMOOENCCCFyznHJObNL1O9TP3+9Kro99rjbY9f4kVr2eOzu6qqn3lzVD3vma/+7XXEyPLq70v+f7Mob45Ebn/8u8ajW2jtba88sjfhda+0LrbVfnrhhT2+tvbK19tzuut9vrX2rtfanE7dndYxMpPe21j7UWntJ6bWft9Ze3lr7aGvtm6v35n/iYa2110zXfF3Xlr+01p7U2oMx+G5r7dcnaM9mGJlIb26tfaC19tLSe99rrf25tfaNExDpsa21V7XWXj0RCaFeUNryk81G9Q4wMpEMmsF7XOnX523cx49orT2ltfaMSfq8cHqlXh21LUNhZCI95sQDR00hCxI9eyIQ4j6ntQfSaa6v/zXZR3+7dFaNSiSSgbE9h7+31n628sC53sOnc5I6T5tIxbh+8sK1/jip2K+t3JY7wahEMngZ2Aoz/6etta9v2NsI7PrI5CAZg/8r7xn+39mwHSfFqESiYh7f2gPpU+/xN63d2silrrjxPTGFFJwXkJeNRKW9aFJzgbYw9AGhf9ta+8NJR3tDjEokJHKQAPUeSQESaV+wbRCDhGH7OGeADL9v7YGKgpDEd541HU8s30ecvxYSacfF20bBqEQy8FQMtUISwD8nYs2pvIpIlKd2xLkJSOHcVa2xnSoQ+8ettf/dWL2eHKMSiSQhGfr7M8g10h1w0182qSN2DTJVkDa/2KEW/zF9ORIsqrVKLyDBBEK/NB3DYFQikUZzXhsi8aQECgUqkY36Yc+IO1Ff/e/YQKQIO4hUc5A+1JT/1Yh0XH9kRKpKJNKIapWi+dQwDJowKpEQpHpLAUlDWoh4v7EMZqRQVUXIMmfDIA77hm2ETIHzSscgZbWNAvm0H7bWvjIaiWBUIrFv5qLIpASphFBVYuwLUonLHsO6Qkrm9ZPE60ns++yipGiGw02G5yVCopREWgpIHnLPbB8kIIWotx8tkIh0c7CzSLcefi+3RiINiRElEjuFakGofcE1/1X5MnvGIc7jcwQiiebKT+TzSCNEEj8KUWOAs6NIIuUiP9i3QZeGUYlEKjxhZjAyuEjBgwpInRwJHMZGYgv57hyJ2EXI4xA7SjpEiUhACvHSvjpS3KjHiERKAHHOBkoAkSvPe+qJxCDet2oxhjvSkoKStrUCUkKWUe46H29tjJzaEkYjksHsY0ABSZPINumiOtFgw20jzFSoQjnhhN42ck4q8TMjuvujSSSqhX0iDxbUxGiFSUPdsVlIipDoGPAOlfO+ozPu2VykGxX62WMucCm4dIlEGiCSmp+AtCF95ghFapAia5S1IiTvUNyoRstdlzTi7iPSMBn+XTjEFT43pFxjDjytuZojNsxSWOA2oErnwNtTZ6QWew3Jd/a4JInE9ql2iCj0UlCRxKFeerjf2wQi50AK8dTmwNPTBlLrXuBSiER1CfZVFUJ9IJPXKn0Y0QZ4TrVRRSLeJNO+3tkSrAqh1lJVEAgjIJAQwJK9NhwugUjUB2OaRKoeGQIZqBSVASkkXvO2BU8MkUikY1W6uBEixcivbaDWtEPb7oVag3MnUlZfzAUXgywuRCyRY3aJ5OmcxHG/qQyoCddD4fyqB6Jqa6Ujj9BBSqbobXicK5HUB1FntSJxDshCtYAYkTQEUC271MqxEokkUnaS9oXMIufJyWlPjZ4PjXMjksH5r0miVBKxO6Qa+jRF1JsBI40iZdgnfXViwEaiIo8xhBFJXRPplrRLCCwIqS3aO0xN9k04JyKxO94/BfieXxpuoKgrLr2YDLLUXBYy+d++6+fZSFTSMQnUFMRVsiKm1Au1xuD3/t7gnIhkkwXBRUd1qxmyiKKt1JWB8lmVBD3YVEvqKxWRnz9ilNUb1RhS8mrapX3U2r0xtOFYW2FNxDWfq2wM2EQ3kQh22VZIKiJeo+GHIitnkTsGvL5M7VItSbkXOCeJtA+kPuqq1qVk666gIwJx3d9wyxW3HAE5ttoO8LeD8b+WNEoUXm2VsertPlLZpKmfZ7KdFJdAJOpMXIYrrWPfVHqIXRQysZ1IKx07V8QfIAIiMeqTwuiL4GK0IwUpU9MqXP9IvEpY5HKoSfK5cwh8Vgmrv+u1ohHymuuEGH06J9LPOWOnWbRZwyMmm35g7FtRfBKD/5yIxPNiW6gmrMXz3GmfeRVJrvYTcoVIXhm4iOf3BsHs7HdJ8z8xoNe21l4xDWyv4mvhv/d18P3WOfymkoTNlICn/5MWBriSzXu/cdRrhjgZj/xdJQ0ph9jOzTHhNZowqYfqDX8Gv+AsW1Bh3aY4JyLxonhlOqQOUDqEETtXD30bIJnrGPjqAS6hSg4D2a/p3wLaKFSRtoL3pB4yI1PCEF5rn5GG+isTz/9rqa+JgYQBj/OmmizXrhOc5HtI2p0TkcRfzCADW2crIiHYLgN6CWvZKhXaZmBqDdRWgUeDVys+DaR+iDTyKlTSbykI2XsAYcTnQiRS22/qPgaIV1fGJJhrssU2Q9Qq9WgD40KL/OGciASKwJCpIvYKVWHmVJLV6LX/E/3sA6R0sK1u8s6QLaGEurw772PgV/QSKYslXduAOF82ijDw2rzU165fbaLYUV5j7yGt90hFXXqvDbGTlsA79X3fJcUSbUeKalfVfswiUPfgc6/6QDvTJ+Bc+vjBfZ0bkWApB4ZEiFYN0N6LyQrYj00Sw8qOOSLpBMao2VkLz6p4r7aXAXTddH4fovA/kjMbVLhmRD+HoBrdmQhzYY5UcVJfSVIn3xjSkEp+y97q7b85MP5JJzYcSYQopL770zZkibfps6ScDsI5EmkXlla/9qC7GZjE+Vu72Uckx+5CzCXizklFHe58vZeXWimOADWTXB/SxLYw+H6HJP0ql6qCo87YR0jj8N5hvM4p9vcQLo1Ih4C0IXUcZmRAGiVHtw+JArMfCZZCC7ElsltcPLeQqaovkq0au1EjcChR4qWuhextkHV9pBfvN1IsyIZlDwzukYkkwetQqSj2kwFieLKdpGKoNWvx624i/VJvKiXVkCSPsMFdI4OdRQYk4NzGGew1JPCaRZ/gfk0ik42jkH2bkKWu8fM/RKECfV4nHiI9lKY6JZEyU+uMIxmqAbeml8VOyc5pPTkYoW+fyKUILh05tzpXZ5EeDp6OSs0eS3m/Q6VLkH6IPWMQtS1/9/B9REm1Zn4fIzq2T6RKvDTOAbJkwYLPs7YvC0PjPOzEFkRKgX2NgUTsz10PkTIQCf5V2yIzzflqcM9vSBw3nMy/jtAxbBBESTlsDypKioSkMZvlxuqMqx2f1SLZtW1up5F4awZKu7LJl/PEg4vx7j7yeZBVL0mvxAg2wO5P2/yuJ3qVHr6nrSFGJXfux3ccpMy+9uZeuC2Reh2vAwx+CBDUfFRmp87oJYSbzncR0aA5SJXsHuK1367GdUOeiGikoM6kQFQULMG5Ha7NbgqZogaQIsuW+mAddVGXNPmttmg7cvo+0udcUSV+5/4RpXqfJEjiOJEa/p/QQaLhFa6n3UhMxTlqye9JsS+R6kxwc+IadWbqiFu7jgWJ5iZiy0imnrit2cOoBiazT7UOzGyMbcTd3VVJUOMokXqxNczaXRWWSF8Detm1BJIqibRA9Ngp3pM+JlW1NxKriRpJtD2FfH20PxOII5ECPSTOtsxzE8657Yhiwi2p4ltjF5GWdquvNs1W0K6amMwCgH7P6rma6KiVQ1DVcB+bApPE4EaN9uqN22+gUjTHnoo08hpj1ftMuNhldQK6Z59Hmvlfft/bjyZ3JhziZOLMbenjPCZbCLq65OqJZJaa/TrCzfQqqM7SpQrAuchodH/+x/up0iKSaJcEuQtkZ5Js8ed1aZMufRbyG8wklCOZYuvoQ5+FmJW4JFWWWEFNVSQNg1A8zwRJc825jcUSdNwcIRI2v2UKo/ezre4jXeGGYthBjEqd7wZ2rRtLsk+nJQmKxNSF2X3Ijmq5Vm/HVHVzKBIhDwnM4Bi+S3YXCeF+qBhEcg7ESKQ40mUtJPc15/afHPGmPthae3f39B4DIVbQ574q5Fp26dtaNqGD66zRwWYxFUpEJyrcSysz2UD6fSWLQVZPRO8nkpz4it8gKCMY2XuV2G/k7juO2FlRYVWahBj7VAskT5a+Wd0mORDuw+RdEgpHww2bYUj0vi6jbRCqPZS9heryn76DzEhEQIy6w6vPuNy1zjmGpZQC74lKjbiuYHDyTnhJ1dDO1jTSHQY5SUzIvgC71vmrbwqci6pGWB2OSLwgbYxKyrlI4rk6p33R7/tdJ4fz6tN6JAofiQ+99IWaI0tBXoiTFThzv1sFiMQronN5SHUla515WcFRlwMhDXVExKaUIeUVqZUJoUKkGgcySM6LYM7jtQ/g6ZAkL0keO3x49T0Sh6RJxaSBjneZ+5Lx7qVRoJOTDU+HhzzUWMIK2Ra5wqTqa3Ocw28OWaadsEDQOzKJRkcypl1+h+D6c25j+ajh7Ad17PL0G6HDd83aMJ2KQyLEsGdi4jsGKRV7VBMCRRIhwC6vUAfUZUdLoA59jwoUkc6aep3DG+oj5QkgkrTKapfgPNR2dqmNZ1UlQKRwsuwphEPmKh2Rrd8qR/uSo4rKdL54blGllXgp20iqItIwRApcL56XfjYG1Wh3Dwk8ngS7BhrMsCz4Q573TJtuIpQBpqryyAQEclP9FnhrIjvWGkQduWst265COIOIDNkktAYDDb6BSLQ57rjPvfc7ahCxayLWhDTh/I8kyJLtpB8iJZAqD7TpVU2IlDbsI0mc75jFnqtgF5HM9DwJUW3zIZny2yLpklvVxOwJJPpia+1zk0SqYYxIEa8hgDbVeBXCiJp7xGgfcyJJ7Iv0kdbaJ6f21O/ctdG9GRAJm6kt9kpVc8QlAslZGdhjFhQuIUnGKsoZu6mnTpH9ErS9xp6y2rU+x7YHw5NKs8KCoV5ncyRRCFWrMwO/I3EQbamwrBJmWPJUIBLvxYFIPJ9a6M42UWWYXJpCsXzPAOrMFI6btYltJO8WZGCiLvydeJOOTn4pLnZiI73ez7V8j3qgPir5tSfhA+3sN8LSRqrafSCTYx/1UZGVLkIP1cZzbffNAN61e8qQQKTYQHQ/45RtUe0LHh1bJLGWb0+Dh3RVNdZ8XOp7E9jzWssVknnW+TlHyDMX3TbY2Ty9uufVRnJ9xFEvZIANuNd6L7w+UgiRPKXoUBIFbCurXvolSUCKciTuFQyiQU8lIa+oN1L9bYAQSufpROK9n+11sWJiHonDIEzUFyRO4jdmbyoC5vJkkWKk0a7Ffln3hYiJIvtNDGnIokHFbMcYqOwgfaC99enZru1vsbFjdzy5KEQaMDhTvN4/awxSd8wjI4k+PRM26Augqhu9C1UqxCsLYl/cZOhrH2nK5c/KiT7P5O9IJPd6DJyHWkymv5bNmmA8XJ7tMWS9KIRIZiqV9eViY/TxJd9FIrPNoCHT2khZyL5gj6QKMmu8soiSFKTeAuGCrO26rUqr+MYUxFXGW/NdJLjPSHDq814gRKJizDBJU4fP5xbdpX75xVO85Jg9ho6FNrCBzH5R+eyhHWeBhGT/BWzAumToWLj3hA70V410k+qIdG9QjWW2Dx1vdrFLRLDngnr+T5RTI2b93H7WW4PbjTzZpDSLBitIo6Qc2FZIZInSWo+6onZJuQQVaypGu7KatY94D4k+IMmAhFQ8Ls2qGJnIRBLoTB2bFMBNNs2xQJybUjtA0iIUEmXp95oLDBA0OcnqtWpfVp7cSyIBMiWySyrVjRv6hGRqiuPOE+9JBSDVvtvxHYqlZ7GlcA5ZEjNyP47VqwIn1RavsOb82G6ps7oXWEqRCLYhE6+DCtmVtwpIiBqRRkC/z+qGQ5DC9xpTyvpz7Yo9gsCuQdXN7SuZUMVW3lNWj0CVkFkVu4/UHAJLRAKGKmOS+qLi+nKMPuFISqTjQgS/IaGi8rIcplcvCStkr5+lzREi+ZIVjwplSPcR7ux0W+NIa4PETfXkvcYuIoHZL3hnoHhHdH8WOgZzCdbUHhvciPms+UqGOwv6UoTGgK9F7JUYscFyLZIKQaRJavAxRDsllhLM+kpo4l7gJiIFqX/JMpdUMoZUVMtNO2MgRjZGgOTa5tIMh4Axu4X9sy9SfNZXKJoYloULq6g2GBr7EimoxfBAnZEOWcSYFQ2nWA1iAMVytlRd+0C6xONGTbJak+49k0Ck/UqkG8DWYadkQ4Kshs2GUFk9u88Tr7OuvRrNqQzIGjB2j+9RuTVqfZf4xCSNEVulRM38k7b3ohLgUIm0C0iVar2Uu2Y/6hCKepvbWKEnDwKllJZBi0jnXNdjnyVOiWxATxwqf/gE7ppEquhrjCuQqu4JANWwRpjEg9bIiZ0CApPZ2aPuJ2nSiHArtNuiMPBssBWRdiElJBVbR8JPgUhjkygTg93EcyOtJHDv2p7bDHNq5orbQQpGybIQRLbs85oN4l9/u9NeBu5CIo2KbG5K6tTdQARZs2+lpU9D5t6uRFoP7Dl2klc2YN2HW8yMR0e98fKGw1W1rYvshAapfU+psmI3NVRD4kqkdZGHIkOqJr1y/1NWMmTa5EqkdcE+mvNAk8TO5mXD4UqkdbErfiZtxIu76ZEWF4krkdZFiNSvqBkeVyKtC0FJK3zrxl+J0g+NK5HWR2qneojoZxVu3YdqCFyJtD7k2rKHUwUbyQNx3jXFlIbCNSC5PhSyCToqqXnVdHoSKPtyq08SAshzb4fAVSKtD8u5/6e19uGFZ8lm8/W57YwvFlcibQMRbht51ZW+FUg0VMHblUjbIev7svNbFiZQeUpw99k/82JwJdJ2iNufzUdDpLrJxDDr3q5E2g7KRfIYCeDYOKwuUaNEKs09susicfXatkN99gjUzeqzAcZNS7guBlcibQcByGzino3nA56bnNswqu1KpG2RJ0FGtQV52sEwuBJpW2T7w6DapNloYghcje1tkWqAfsMNGKrvh7qZM0T2TGB4b/k0gzvHlUjbIo/vEgro17TJtQ1TBXAl0rZQm2SPTftM1RW4UW3DeG1XIm2LPGF7eFy9tu2RTTDyWI0hcSXS9lCfxBZiI6UmCWx4b1+lIfBveWu4JxF7E98AAAAASUVORK5CYII=";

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
// Permissions: [key, short column name, what it allows]
const PERMS = [
  ["dashboard", "Dashboard", "See the dashboard and today's totals"],
  ["sales", "Sell", "Open a till and sell food and drinks"],
  ["orders", "History", "See past sales and reprint receipts"],
  ["void", "Cancel", "Cancel (void) a sale, with a reason"],
  ["payfix", "Fix pay", "Correct how a sale was paid (e.g. cash entered instead of transfer). Same amount, with a reason. Not their own sales, and only while that till is open"],
  ["kitchen", "Cook", "Record cooking (takes ingredients out of stock)"],
  ["counter", "Counter", "Send cooked food to the counter and count what is left there"],
  ["writeoff", "Write-off", "Write off spoilt, burnt or free food"],
  ["moves", "Move stock", "Move stock between store, kitchen, fridge and freezer"],
  ["inventory", "Inventory", "Add stock items and correct counts"],
  ["purchases", "Purchases", "Record purchases and receive deliveries"],
  ["expenses", "Expenses", "Record expenses"],
  ["debts", "Debts", "See and settle money owed to us and money we owe"],
  ["reports", "Reports", "See financial reports, profit and till closings"],
  ["prices", "Prices", "Add menu items and change prices (owner recommended)"],
  ["camera", "Camera", "Use the camera and AI counting"]
];
const PERMN = Object.fromEntries(PERMS.map((p) => [p[0], p[1]]));
// Default role templates, from most to least access. The owner can change the boxes in Admin settings.
const ROLES = [
  ["manager", "Manager", ["dashboard", "sales", "orders", "void", "payfix", "kitchen", "counter", "writeoff", "moves", "inventory", "purchases", "expenses", "debts", "reports", "camera"]],
  ["accountant", "Accountant", ["dashboard", "orders", "purchases", "expenses", "debts", "reports"]],
  ["supervisor", "Supervisor", ["dashboard", "sales", "orders", "payfix", "counter", "moves"]],
  ["cashier", "Cashier", ["sales", "orders"]],
  ["storekeeper", "Storekeeper", ["inventory", "moves", "purchases"]],
  ["kitchen", "Chef / Kitchen", ["kitchen", "counter", "writeoff", "moves"]],
  ["waiter", "Waiter", ["sales"]],
  ["viewer", "Viewer", ["dashboard", "orders", "reports"]]
];
// Role templates in use: the owner's saved boxes, else the defaults
const roleList = () => { const saved = S.set?.roles || {}; const extra = Object.keys(saved).filter((k) => !ROLES.some((r) => r[0] === k));
  return [...ROLES.map(([k, n, p]) => [k, saved[k]?.name || n, saved[k] ? saved[k].perms : p]), ...extra.map((k) => [k, saved[k].name, saved[k].perms || []])]; };
const roleOf = (k) => roleList().find((r) => r[0] === k);
const permsOf = (k) => Object.fromEntries((roleOf(k)?.[2] || []).map((p) => [p, true]));
// Staff approved before the kitchen permission was split keep the same powers
const expandPerms = (p) => { p = { ...(p || {}) }; if (p.kitchen && p.counter == null && p.writeoff == null && p.moves == null) Object.assign(p, { counter: true, writeoff: true, moves: true }); return p; };
const rank = (r) => { const i = roleList().findIndex((x) => x[0] === r); return i < 0 ? 99 : i; };
const METHODS = [["cash", "Cash", ["cash"]], ["pos", "POS", ["pos"]], ["transfer", "Transfer", ["transfer"]], ["cash_pos", "Cash + POS", ["cash", "pos"]],
  ["cash_tr", "Cash + Transfer", ["cash", "transfer"]], ["pos_tr", "POS + Transfer", ["pos", "transfer"]]];
// Ways to pay suppliers and expenses
const OUTPAY = [["cash", "Cash", ["cash"]], ["transfer", "Transfer", ["transfer"]], ["pos", "POS", ["pos"]], ["tr_cash", "Transfer + Cash", ["transfer", "cash"]], ["pos_cash", "POS + Cash", ["pos", "cash"]], ["tr_pos", "Transfer + POS", ["transfer", "pos"]]];
// Where stock is kept. Store = main store room; the others are cold storage.
// Kitchen = brought in to be cooked soon (e.g. fresh chicken from the market going straight to the pot).
const LOCS = [["store", "Store"], ["kitchen", "Kitchen"], ["fridge", "Fridge"], ["freezer", "Freezer"]];
const OFFSTORE = ["kitchen", "fridge", "freezer"];   // places kept in cold.*; the store holds the rest
const COOK_ORDER = ["kitchen", "fridge", "freezer", "store"];
// Where an item normally goes when bought. Fresh meat and fish go to the freezer unless the item says otherwise.
const PERISH = /chicken|turkey|beef|goat|meat|croaker|catfish|tilapia|mackerel|titus|fish|snail|prawn|shrimp|gizzard|liver|sausage/i;
const guessPerish = (i) => !!i && i.cat === "Protein" && PERISH.test(i.name) && !/dry|dried|stock|smoked/i.test(i.name);
const isPerish = (i) => i?.perish ?? guessPerish(i);
const homeOf = (i) => i?.home || (isPerish(i) ? "freezer" : "store");
// How long perishables may stay in each place before someone must act. Store: never (raw meat must be kept cold or cooked).
const KEEP_DAYS = { fridge: 2, freezer: 90 };
const DAY = 864e5;
// Problems with a perishable item: [place, message]. "since" = when the place last went from empty to having stock.
function perishIssues(i) {
  if (!isPerish(i) || i.active === false) return [];
  const out = [], now = Date.now(), via = i.cold?.via || {};
  LOCS.forEach(([l, n]) => { if (locQ(i, l) <= 0) return; const t = via[l]?.s || via[l]?.t || 0, days = t ? Math.floor((now - t) / DAY) : 0;
    if (l === "store") out.push([l, "Fresh meat or fish in the store. Move it to the freezer, the fridge or the kitchen."]);
    else if (l === "kitchen" && t && ymd(new Date(t)) !== ymd(new Date())) out.push([l, `In the kitchen ${days ? "for " + days + " day" + (days > 1 ? "s" : "") : "since yesterday"} and not cooked. Cook it, move it back to the freezer, or record it as spoilt.`]);
    else if (KEEP_DAYS[l] && t && days > KEEP_DAYS[l]) out.push([l, `In the ${n.toLowerCase()} for ${days} days (limit ${KEEP_DAYS[l]}). Use it first, or record it as spoilt.`]); });
  return out;
}
// Arrival record for a place: keep the "since" time if the place already had stock
const viaRec = (i, l, f, had) => { const old = i?.cold?.via?.[l]; return { f, t: Date.now(), s: had > 0 && old ? (old.s || old.t || Date.now()) : Date.now() }; };
// Short note on how stock last arrived in a place: "from Freezer · 2:15 PM" or "bought · 19 Dec"
const viaNote = (i, l) => { const v = i?.cold?.via?.[l]; if (!v || !v.t || locQ(i, l) <= 0) return "";
  const d = new Date(v.t), today = ymd(d) === ymd(new Date()), when = today ? fTime(d) + " today" : d.toLocaleDateString("en-GB", { timeZone: TZ, day: "numeric", month: "short" }) + ", " + fTime(d);
  return `${v.f === "bought" ? "Bought" : v.f === "count" ? "Counted" : "From " + (LOCN[v.f] || v.f).toLowerCase()} · ${when}`; };
const LOCN = Object.fromEntries(LOCS);
const PLAB = { cash: "Cash", pos: "POS", transfer: "Transfer" };
const CAT_ORDER = ["Rice", "Pasta", "Swallow & soups", "Proteins", "Sides & small chops", "Drinks"];
const INV_CATS = ["Food stuff", "Protein", "Vegetables", "Oil", "Spices & seasoning", "Drinks", "Packaging", "Gas & others"];
const UNITS = ["bag", "half bag", "paint", "derica", "mudu", "cup", "tablespoon", "teaspoon", "tin", "kg", "g", "litre", "jerrycan (25L)", "gallon", "bottle", "can", "crate", "carton", "pack", "sachet", "cube", "piece", "fish", "tuber", "bunch", "finger", "basket", "bundle", "nylon", "heap", "head", "tray", "bucket", "cylinder (12.5kg)", "wrap"];
// How the customer takes the order (like Chicken Republic / Sweet Sensation: pay first, then eat in, take away or deliver)
const OTYPES = [["eatin", "Eat in"], ["takeaway", "Takeaway"], ["delivery", "Delivery"]];
const OTN = Object.fromEntries(OTYPES);
const DELIV = ["Own rider", "Chowdeck", "Glovo", "Other"];
const SELL_UNITS = ["plate", "piece", "portion", "wrap", "bowl", "cup", "bottle", "can", "pack", "fish", "platter", "glass"];
const CONTAINERS = ["cooler", "pot", "tray", "bucket", "basin", "flask"];
const EXP_CATS = ["Cooking gas", "Diesel / fuel", "Electricity", "Salaries & wages", "Rent", "Repairs & maintenance", "Transport & logistics", "Cleaning & toiletries", "Levies & taxes", "Bank & POS charges", "Other"];
const WO_REASONS = ["Spoilt / leftover thrown away", "Burnt or badly cooked", "Staff meal", "Complimentary (free to customer)", "Other"];

/* ---------- State ---------- */
const S = {
  u: null, me: null, set: undefined, menu: [], menuRaw: [], inv: [], invAll: [], staff: [], logs: [], debts: [], till: null, myTills: [], raw: {}, br: "",
  orders: [], prod: [], trf: [], wo: [], pur: [], exp: [], adj: [], mov: [], dp: [], tills: [], permKey: "",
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
const stamp0 = () => ({ by: S.u.uid, byName: byName(), branch: curB() || "main", at: serverTimestamp() });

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
/* ---------- Branches ---------- */
const brList = () => (S.set?.branches?.length ? S.set.branches : [{ id: "main", name: "Main branch", location: "" }]);
const brName = (id) => brList().find((b) => b.id === (id || "main"))?.name || "Main branch";
const multiBr = () => brList().length > 1;
const curB = () => (S.br && S.br !== "all" ? S.br : multiBr() ? null : brList()[0].id);   // the branch actions are recorded in
const inBr = (x) => S.br === "all" || !S.br || (x.branch || "main") === S.br;
function needBr() { if (curB()) return true; toast("Choose a branch at the top of the page first. Everything is recorded per branch.", true); $("#b-sel")?.focus(); return false; }
// Stock items belong to a branch. A recipe or drink linked to an item in one branch uses the item with the same name in the branch being worked in.
const invExact = (id) => S.invAll.find((i) => i.id === id);
const inv = (id, b = curB()) => { const i = invExact(id); if (!i || !b || (i.branch || "main") === b) return i;
  return S.invAll.find((x) => (x.branch || "main") === b && x.name.toLowerCase() === i.name.toLowerCase()) || null; };
// Cooked food in the kitchen and at the counter is counted per branch. Main branch keeps the original fields.
const qPath = (t, b) => (b === "main" ? (t === "pos" ? "posQty" : "kitchenQty") : `${t === "pos" ? "posQ" : "kitQ"}.${b}`);
const qRaw = (m, t, b) => (b === "main" ? +(t === "pos" ? m.posQty : m.kitchenQty) || 0 : +(m[t === "pos" ? "posQ" : "kitQ"]?.[b]) || 0);
const qUpd = (o, b = curB() || "main") => Object.fromEntries(Object.entries(o).map(([t, v]) => [qPath(t, b), increment(v)]));
// Special (promotion) price: used from its start date to its end date (WAT), then the normal price comes back by itself
const promoNow = (m, d = ymd(new Date())) => { const p = m.promo; return p && +p.price > 0 && p.from && p.to && d >= p.from && d <= p.to ? p : null; };
const menuView = (m) => { const b = S.br === "all" && multiBr() ? null : curB() || "main";
  const pr = promoNow(m);
  return { ...m, _raw: m, sell: pr ? Math.round(+pr.price) : +m.price || 0, promoOn: pr, posQty: b ? qRaw(m, "pos", b) : sum(brList(), (x) => qRaw(m, "pos", x.id)), kitchenQty: b ? qRaw(m, "kit", b) : sum(brList(), (x) => qRaw(m, "kit", x.id)) }; };
const RANGE = ["orders", "prod", "trf", "wo", "pur", "exp", "adj", "mov", "dp", "tills"];
function refilter() {
  RANGE.forEach((k) => (S[k] = (S.raw[k] || []).filter(inBr)));
  S.debts = (S.raw.debts || []).filter(inBr);
  S.inv = S.invAll.filter(inBr);
  S.menu = S.menuRaw.map(menuView);
  S.till = (S.myTills || []).find((t) => (t.branch || "main") === curB()) || null;
}
const menuItem = (id) => S.menu.find((m) => m.id === id);
const per = (i) => (+i?.per > 0 ? +i.per : 1);
// Known kitchen conversions, used to suggest the new number when an item's small unit changes
const CONV = { "cup>tablespoon": 16, "cup>teaspoon": 48, "tablespoon>teaspoon": 3, "kg>g": 1000, "litre>cup": 4, "litre>tablespoon": 67 };
const convRate = (a, b) => a === b ? 1 : CONV[a + ">" + b] || (CONV[b + ">" + a] ? 1 / CONV[b + ">" + a] : 0);
const costUse = (i) => (i ? (+i.cost || 0) / per(i) : 0);
const useUnit = (i) => (i?.useUnit || i?.unit || "");
const pl = (u, q) => (q === 1 || !u || /^(kg|g|cl|ml|fish)\b/i.test(u)) ? u : u.replace(/^[a-z]+/i, (w) => /(s|sh|ch|x)$/i.test(w) ? w + "es" : w + "s");
function fq(i, q) {
  q = r2(q); if (!i) return String(q);
  const p = per(i); if (p <= 1 || !i.useUnit || i.useUnit === i.unit) return `${q} ${pl(i.unit, q)}`;
  const neg = q < 0; q = Math.abs(q);
  const w = Math.floor(q / p + 1e-9), rem = r2(q - w * p), out = [];
  if (w) out.push(`${w} ${pl(i.unit, w)}`); if (rem || !w) out.push(`${rem} ${pl(i.useUnit, rem)}`);
  return (neg ? "−" : "") + out.join(" + ");
}
const lowAt = (i) => (i.low != null ? +i.low : (+i.reorder || 0) * per(i));   // alert level, in kitchen units
// Items never bought yet (no stock, no cost) are not alerted as "finished".
// Sensible "almost finished" levels, in the kitchen unit (e.g. curry: alert when 10 sachets are left, not when you hold 1 carton)
// A number works in any unit; {unit: n} gives the level for the unit the kitchen uses (e.g. garlic in g or kg).
const ALERT_DEF = {
  // food stuff
  "rice (long grain)": 6, "basmati rice": 3, "ofada rice": 4, "spaghetti": 5, "beans": 4, "garri": 4, "semovita": 3, "pounded yam flour": 3, "flour": 4, "egusi": 4, "ogbono": 4,
  "sugar": { cup: 10, kg: 2 }, "butter / margarine": 2, "milk (powdered)": 10, "baking powder": 1, "yam": 5, "coconut": 3, "palm kernel (for banga)": 4, "pumpkin seeds (ugbo)": 4,
  // oil, gas
  "vegetable oil": 5, "palm oil": 5, "groundnut oil": 5, "cooking gas": 3, "charcoal": 1,
  // vegetables (fresh): paint-measured ones alert at about 1 paint; leaves at 2 nylons or bundles
  "fresh tomatoes": 1, "fresh pepper": 1, "scotch bonnet (ata rodo)": 1, "tatashe (red bell pepper)": 1, "onions": 3, "okra": 1, "plantain": 10,
  "ugwu (pumpkin leaf)": 2, "bitter leaf": 2, "scent leaf (nchanwu)": 2, "oha leaves": 2, "uziza leaves": 2, "waterleaf": 2, "spinach (efo tete)": 2, "utazi leaves": 1, "spring onions": 2,
  "green bell pepper": 5, "cabbage": 2, "lettuce": 2, "cucumber": 4, "carrots": { kg: 1, piece: 10 }, "green peas": { kg: 1, pack: 2 }, "irish potatoes": { kg: 2, paint: 1 }, "sweet corn": 3,
  "garlic": { g: 200, kg: 0.2, bulb: 5 }, "ginger": { g: 200, kg: 0.2 },
  // spices & seasoning
  "tomato paste": 10, "salt": { tablespoon: 200, teaspoon: 600, cup: 12 }, "maggi / seasoning cubes": 30, "curry": 10, "thyme": 10, "crayfish": 4, "dry pepper (ground)": 3, "locust beans (iru)": 3,
  // protein
  "chicken": 10, "turkey": 8, "beef": 3, "goat meat": 3, "croaker fish": 5, "catfish": 2, "eggs": 10, "stockfish": 3, "ponmo (cow skin)": 5, "dry fish": 3,
  // drinks, packaging
  "table water (75cl)": 6, "coca-cola (50cl)": 6, "fanta (50cl)": 6, "sprite (50cl)": 6, "maltina": 6, "chivita juice (1l)": 3, "hollandia yoghurt": 4, "heineken": 6, "guinness stout": 6,
  "takeaway packs": 30, "nylon bags": 50, "toothpicks and serviettes": 3 };
// Suggested alert level for any item: from the list above, else about a fifth of one bought unit (at least 1 kitchen unit)
const suggestLow = (i) => { let d = ALERT_DEF[(i.name || "").toLowerCase()];
  if (d != null && typeof d === "object") d = d[i.useUnit || i.unit] ?? null;
  if (d != null && per(i) > 1 && d >= per(i)) d = null;   // never suggest a full bought unit
  if (d != null) return d;
  // anything else: about a fifth of one bought unit; for things counted one by one (kg, piece, bundle, nylon…) 2 of them
  return per(i) > 1 ? Math.max(1, Math.round(per(i) / 5)) : lowAt(i) || 2; };
// An alert level of one whole bought unit or more (for items with a smaller kitchen unit) fires as soon as you have just bought one: usually too high
const alertTooHigh = (i) => per(i) > 1 && lowAt(i) >= per(i);
const noAlert = (i) => !(lowAt(i) > 0);
const alertNeedsLook = (i) => alertTooHigh(i) || noAlert(i);
const isLow = (i) => i.active !== false && (+i.qty || 0) <= lowAt(i) && (lowAt(i) > 0 || +i.cost > 0) && !((+i.qty || 0) <= 0 && !(+i.cost > 0));
// Quantity in each place. qty is the total; kitchen, fridge and freezer are kept in cold.*; the store holds the rest.
const locQ = (i, l) => l === "store" ? r2((+i?.qty || 0) - OFFSTORE.reduce((t, k) => t + Math.max(0, +i?.cold?.[k] || 0), 0)) : Math.max(0, +i?.cold?.[l] || 0);
// Units an item can be counted or bought in: [name, kitchen units in one]
// Units an item can be bought or counted in: main unit, any extra buying units (e.g. salt by bag or carton), then the kitchen unit
const altOf = (i) => (i?.alt || []).filter((a) => a && a.unit && +a.per > 0 && a.unit !== i.unit && a.unit !== i.useUnit);
const unitsOf = (i) => { const u = [[i.unit, per(i)], ...altOf(i).map((a) => [a.unit, +a.per])]; if (per(i) > 1 && i.useUnit && i.useUnit !== i.unit) u.push([i.useUnit, 1]); return u; };
// Take q kitchen-units out of an item, cold places first or from a named place. Returns the Firestore update and where it came from.
function takeOut(i, q, from) {
  const order = from ? [from] : COOK_ORDER, took = {}; let left = q;
  for (const l of order) { if (left <= 0) break; const t = Math.min(left, Math.max(0, locQ(i, l))); if (t > 0) { took[l] = r2(t); left = r2(left - t); } }
  if (left > 0) took[order[order.length - 1]] = r2((took[order[order.length - 1]] || 0) + left);
  const upd = { qty: increment(-r2(q)) };
  OFFSTORE.forEach((l) => { if (took[l]) upd["cold." + l] = increment(-took[l]); });
  return { upd, took };
}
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
    case "week": f = addDays(t, -((new Date(t + "T12:00:00Z").getUTCDay() + 6) % 7)); label = "This week"; break;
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
  [["orders", "orders"], ["production", "prod"], ["transfers", "trf"], ["writeoffs", "wo"], ["purchases", "pur"], ["expenses", "exp"], ["adjustments", "adj"], ["moves", "mov"], ["debtpays", "dp"], ["tills", "tills"]]
    .forEach(([c, k]) => { S[k] = []; S.raw[k] = []; S.rsubs.push(onSnapshot(q(c), (s) => { S.raw[k] = rows(s); S[k] = S.raw[k].filter(inBr); paint(); }, (e) => { console.error(c, e); })); });
  paint();
}

// Today's orders (all branches the person can see): order numbers and the Waiting orders screen. Moves to the new day by itself.
function subToday() {
  const d = ymd(new Date()); if (S.todayKey === d && S.todayU) return;
  S.todayU?.(); S.todayKey = d; S.today = S.today || [];
  S.todayU = onSnapshot(query(col("orders"), where("day", "==", d)), (s) => { S.today = rows(s); paint(); }, (e) => console.error("today", e));
}
setInterval(() => { if (!S.started) return; if (S.todayU && S.todayKey !== ymd(new Date())) subToday(); if (S.page === "collect") paint(); }, 30000);

// Phones: every table with headings becomes a stack of cards (each row a card, each cell "Heading: value"),
// so nothing is cut off and nobody has to scroll sideways. Runs by itself whenever a table appears.
function cardTables() {
  $$("table:not(.fin):not(.mx)").forEach((t) => {
    if (t.closest(".rc")) return; const H = [...t.querySelectorAll("thead th")].map((th) => th.textContent.trim()); if (!H.length) return;
    t.classList.add("cards");
    t.querySelectorAll("tbody tr").forEach((tr) => { [...tr.children].forEach((td, k) => { if (td.dataset.label === undefined) td.dataset.label = H[k] || ""; }); });
    // Stack as cards only when the table does not fit its space (phones, tablets, narrow windows)
    const box = t.parentElement; if (!box || !t.offsetParent) return;
    t.classList.remove("stack"); if (t.scrollWidth > box.clientWidth + 2) t.classList.add("stack");
  });
}
addEventListener("resize", () => { cancelAnimationFrame(ctRaf); ctRaf = requestAnimationFrame(() => { ctRaf = 0; cardTables(); }); });
let ctRaf = 0;
new MutationObserver(() => { if (!ctRaf) ctRaf = requestAnimationFrame(() => { ctRaf = 0; cardTables(); }); }).observe(document.body, { childList: true, subtree: true });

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
  if (pw.length < 8 || !/[a-z]/i.test(pw) || !/\d/.test(pw)) return (m.textContent = "Use a password of at least 8 characters with both letters and numbers.");
  const b = $("#j-go"); b.disabled = true; joining = nm;
  try { const c = await createUserWithEmailAndPassword(auth, em, pw); await updateProfile(c.user, { displayName: nm }).catch(() => { }); await sendEmailVerification(c.user).catch(() => { }); }
  catch (x) {
    joining = null;
    m.textContent = x.code === "auth/email-already-in-use" ? "That email already has a login. Sign in instead." :
      x.code === "auth/invalid-email" ? "That email is not valid." : x.code === "auth/weak-password" ? "Choose a stronger password." :
        x.code === "auth/network-request-failed" ? "No internet connection." : "Could not create the login. Try again.";
  }
  b.disabled = false;
};
$$("[data-signout]").forEach((b) => (b.onclick = () => signOut(auth)));
$("#w-chk").onclick = async () => { try { await reload(auth.currentUser); } catch (e) { }
  if (auth.currentUser?.emailVerified) { $("#w-em").classList.add("done"); $("#w-m").textContent = "Email confirmed. Now wait for the owner to approve you."; updateDoc(doc(db, "users", auth.currentUser.uid), { emailVerified: true }).catch(() => { }); }
  else $("#w-m").textContent = "Not confirmed yet. Open the link in the email first (check spam).";
};
$("#w-re").onclick = async () => { try { await sendEmailVerification(auth.currentUser); $("#w-m").textContent = "Link sent again. Check your email and spam folder."; } catch (e) { $("#w-m").textContent = "Please wait a minute before asking again."; } };
// Sign out automatically after a period with no activity (set by the owner)
let lastAct = Date.now();
["pointerdown", "keydown", "touchstart"].forEach((t) => addEventListener(t, () => (lastAct = Date.now()), { passive: true, capture: true }));
setInterval(() => { const m = +(S.set?.idleMins ?? 30); if (S.u && m > 0 && Date.now() - lastAct > m * 60000) { signOut(auth).then(() => { $("#li-m").textContent = `Signed out after ${m} minutes with no activity. Sign in again.`; }); lastAct = Date.now(); } }, 30000);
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

function stopAll() { S.todayU?.(); S.todayU = null; S.todayKey = ""; S.today = []; lowSeen = null; S.permKey = ""; S.till = null; S.debts = []; S.subs.forEach((u) => u()); S.rsubs.forEach((u) => u()); S.subs = []; S.rsubs = []; S.gsubs = false; S.started = false; S.built.clear(); }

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
    if (S.u.emailVerified && !me.emailVerified) updateDoc(doc(db, "users", S.u.uid), { emailVerified: true }).catch(() => { });
    $("#w-em")?.classList.toggle("done", !!S.u.emailVerified);
    if (!OWNER && me.status !== "active") {
      if (me.status === "suspended") return view("v-block", "Your access has been suspended by the owner.");
      if (me.status === "removed") return view("v-block", "You no longer have access to this system.");
      return view("v-wait");
    }
    CAN = OWNER ? {} : expandPerms(me.perms);
    startApp();
  }, (e) => { console.error(e); view("v-block", "Could not load your account. If you were just approved, sign out and sign in again."); }));
});

/* ---------- App start, navigation and routing ---------- */
// [page, label, who can see it, shows the date range, group]
const PAGES = [
  ["dashboard", "Dashboard", () => can("dashboard"), true, "Overview"],
  ["sales", "Sales", () => can("sales"), false, "Front of house"],
  ["collect", "Waiting orders", () => can("sales") || can("counter"), false, "Front of house"],
  ["orders", "Sales history", () => can("orders") || can("void"), true, "Front of house"],
  ["kitchen", "Kitchen", () => can("kitchen") || can("counter") || can("writeoff"), true, "Back of house"],
  ["inventory", "Inventory", () => can("inventory") || can("purchases") || can("kitchen") || can("moves"), true, "Back of house"],
  ["purchases", "Purchases", () => can("purchases"), true, "Back of house"],
  ["expenses", "Expenses", () => can("expenses"), true, "Money"],
  ["debts", "Debts", () => can("debts"), true, "Money"],
  ["reports", "Financial reports", () => can("reports"), true, "Money"],
  ["camera", "Camera", () => can("camera"), false, "Admin"],
  ["admin", "Admin settings", () => OWNER || can("prices"), false, "Admin"]
];
const ICON = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  sales: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  collect: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  orders: '<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 1 .7V2l-1 .7-3-2-3 2-3-2-3 2-3-2z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  kitchen: '<path d="M6 13.9A4 4 0 0 1 8 6a5 5 0 0 1 8 0 4 4 0 0 1 2 7.9V21H6z"/><path d="M6 17h12"/>',
  inventory: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  purchases: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
  expenses: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  debts: '<path d="M16 3h5v5M21 3l-7 7M8 21H3v-5M3 21l7-7"/>',
  reports: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  admin: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
const ico = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ""}</svg>`;
function startApp() {
  $("#auth").hidden = true; $("#appv").hidden = false;
  $("#me-n").textContent = byName();
  $("#me-r").textContent = OWNER ? "Owner (admin)" : (roleOf(S.me.role)?.[1] || "Staff");
  let g = ""; $("#nav").innerHTML = PAGES.filter((p) => p[2]()).map((p) => { const h = p[4] !== g ? `<span class="grp">${esc(p[4])}</span>` : ""; g = p[4]; return h + `<a href="#${p[0]}" data-p="${p[0]}">${ico(p[0])}<span>${p[1]}</span></a>`; }).join("");
  const pk = OWNER ? "owner" : JSON.stringify(CAN); if (pk !== S.permKey) { S.permKey = pk; S.built.clear(); }
  if (!S.gsubs) {
    S.gsubs = true;
    S.subs.push(onSnapshot(col("menu"), (s) => { S.menuRaw = rows(s).sort((a, b) => catSort(a.cat || "", b.cat || "") || a.name.localeCompare(b.name)); S.menu = S.menuRaw.map(menuView); paint(); }, console.error));
    S.subs.push(onSnapshot(col("inventory"), (s) => { S.invAll = rows(s).sort((a, b) => a.name.localeCompare(b.name)); S.inv = S.invAll.filter(inBr); lowCheck(); paint(); }, console.error));
    if (can("debts") || can("purchases") || can("dashboard") || can("reports")) S.subs.push(onSnapshot(query(col("debts"), orderBy("at", "desc"), limit(800)), (s) => { S.raw.debts = rows(s).sort((a, b) => a.at - b.at); S.debts = S.raw.debts.filter(inBr); paint(); }, console.error));
    if (can("sales") || can("counter")) subToday();
    if (can("payfix")) S.subs.push(onSnapshot(query(col("tills"), where("status", "==", "open")), (s) => { S.tillsAll = rows(s); paint(); }, console.error));
    if (can("sales")) S.subs.push(onSnapshot(query(col("tills"), where("by", "==", S.u.uid), where("status", "==", "open")), (s) => { S.myTills = rows(s); S.till = S.myTills.find((t) => (t.branch || "main") === curB()) || null; paint(); }, console.error));
    if (OWNER) {
      S.subs.push(onSnapshot(col("users"), (s) => { S.staff = s.docs.map((d) => ({ id: d.id, ...d.data() })); if (!S.staffDirty) paint(); }, console.error));
      S.subs.push(onSnapshot(query(col("logs"), orderBy("at", "desc"), limit(300)), (s) => { S.logs = rows(s); paint(); }, console.error));
    }
    subRange();
  }
  S.myBr = OWNER ? "all" : (S.me.branch || "all");
  if (S.myBr !== "all") S.br = S.myBr;
  else if (!S.br) { let saved = ""; try { saved = localStorage.getItem("sv-br") || ""; } catch (e) { } S.br = saved && (saved === "all" || brList().some((b) => b.id === saved)) ? saved : (multiBr() ? "all" : brList()[0].id); }
  S.started = true;
  applySettings(); refilter(); voiceBtn(); route(); lowCheck();
  if (!S.signLogged) { S.signLogged = true; const bt = writeBatch(db); lg(bt, "Signed in", `${byName()} · ${/Android|iPhone|iPad/i.test(navigator.userAgent) ? "phone/tablet" : "computer"} · ${navigator.userAgent.match(/(Chrome|Firefox|Safari|Edg)\/[\d.]+/)?.[0] || "browser"}`); commit(bt).catch(() => { }); }
}
function brSel() {
  const sel = $("#b-sel"); if (!sel) return;
  if (S.br && S.br !== "all" && !brList().some((b) => b.id === S.br)) S.br = multiBr() ? "all" : brList()[0].id;
  sel.hidden = !multiBr() || (S.myBr && S.myBr !== "all");
  sel.innerHTML = opt("all", "All branches", S.br === "all") + brList().map((b) => opt(b.id, b.name, b.id === S.br)).join("");
  $("#b-fixed").hidden = !(multiBr() && S.myBr && S.myBr !== "all"); $("#b-fixed").textContent = brName(S.myBr);
}
function setBr(v) { S.br = v; try { localStorage.setItem("sv-br", v); } catch (e) { } refilter(); lowSeen = null; S.lowHide = false; lowCheck(); paint(true); brSel(); }
function applySettings() {
  brSel(); if (S.started) refilter();
  const n = S.set?.name || "Savoria";
  $("#brand").innerHTML = esc(n) + "<i></i>"; document.title = n + " | Restaurant Management";
}
function route() {
  if (!S.started) return;
  const allowed = PAGES.filter((p) => p[2]());
  let p = location.hash.slice(1);
  if (!allowed.some((x) => x[0] === p)) p = allowed[0]?.[0] || "";
  if (p !== "admin") S.staffDirty = false;
  if (p !== "camera") camStop();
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
  if (p === "inventory") applyInvFilter();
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

$("#b-sel").onchange = (e) => setBr(e.target.value);
/* Range picker */
$("#r-sel").onchange = (e) => {
  S.rkey = e.target.value; const c = S.rkey === "custom"; $("#r-cus").hidden = !c;
  if (c) { const t = ymd(new Date()); $("#r-from").value ||= t; $("#r-to").value ||= t; $("#r-from").focus(); return; }
  subRange();
};
$("#r-go").onclick = () => { S.rfrom = $("#r-from").value; S.rto = $("#r-to").value; if (!S.rfrom) return toast("Choose a start date.", true); subRange(); };

let priceDay = ymd(new Date());
setInterval(() => { const d = ymd(new Date()); if (d !== priceDay) { priceDay = d; S.menu = S.menuRaw.map(menuView); paint(); } }, 60000);
/* Clock */
const tick = () => { const d = new Date(); $("#clock").textContent = d.toLocaleDateString("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", year: "numeric" }) + " · " + fTime(d) + " WAT"; };
tick(); setInterval(tick, 20000);

/* ---------- Low-stock alerts: banner, spoken alert and pop-up notification ---------- */
const seesStock = () => can("inventory") || can("purchases") || can("kitchen") || can("moves") || can("dashboard");
let lowSeen = null;
const voiceOn = () => { try { return localStorage.getItem("sv-voice") !== "off"; } catch (e) { return true; } };
function speak(t) {
  if (!voiceOn() || !("speechSynthesis" in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-GB"; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) { }
}
function popup(title, body) {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    navigator.serviceWorker?.ready.then((r) => r.showNotification(title, { body, icon: "icons/icon-192.png", tag: "sv-low", renotify: true }))
      .catch(() => new Notification(title, { body, icon: "icons/icon-192.png" }));
  } catch (e) { }
}
const brTag = (x) => (S.br === "all" && multiBr() ? ` (${brName(x.branch)})` : "");
function lowText(i) { return (+i.qty || 0) <= 0 ? `${i.name}${brTag(i)} has finished` : `${i.name}${brTag(i)} is low: only ${fq(i, i.qty)} left`; }
function lowCheck() {
  if (!S.started || !seesStock() || !S.inv.length) return;
  const low = S.inv.filter(isLow), ids = new Set(low.map((i) => i.id));
  const fresh = lowSeen ? low.filter((i) => !lowSeen.has(i.id)) : null;
  lowSeen = ids; lowBar(low);
  if (fresh === null) { if (low.length) speak(`Attention. ${low.length} kitchen item${low.length > 1 ? "s are" : " is"} low or finished. Please restock.`); return; }
  fresh.forEach((i) => {
    const t = lowText(i) + ". Restock now to avoid running out.";
    toast("Low stock: " + t, true); speak("Low stock alert. " + t); popup("Low stock: " + i.name, t);
  });
}
function lowBar(low) {
  const b = $("#lowbar"); if (!b) return;
  low = low || S.inv.filter(isLow);
  b.hidden = !low.length || !seesStock() || S.lowHide;
  if (b.hidden) return;
  b.innerHTML = `<span><b>Low stock:</b> ${low.slice(0, 4).map((i) => esc(lowText(i))).join(" · ")}${low.length > 4 ? ` and ${low.length - 4} more` : ""}. Restock to avoid running out.</span>
    ${can("inventory") && (low.some(alertTooHigh) || S.inv.some((i) => i.active !== false && noAlert(i) && +i.cost > 0)) ? '<button class="btn sm" type="button" id="lowa">Check alert levels</button>' : ""}<button class="btn sm" type="button" id="lowv">See low items</button>${can("purchases") ? '<button class="btn sm" type="button" id="lowr">Restock</button>' : ""}<button class="x" type="button" id="lowx" aria-label="Hide for now">×</button>`;
  $("#lowx").onclick = () => { S.lowHide = true; b.hidden = true; };
  $("#lowv").onclick = showLow; if ($("#lowa")) $("#lowa").onclick = alertDlg; if ($("#lowr")) $("#lowr").onclick = restockDlg;
}
// Open Inventory filtered to low or finished items; for staff who cannot open Inventory, show the list in a pop-up
function showLow() {
  const canInv = PAGES.find((p) => p[0] === "inventory")[2]();
  if (!canInv) {
    const low = S.inv.filter(isLow);
    return modal({ title: "Low or finished stock", submit: "", body: low.length ? tbl(["Item", "Left", "Alert at"], low.map((i) => [esc(i.name + brTag(i)), `<span class="b ${(+i.qty || 0) <= 0 ? "bad" : "warn"}">${esc((+i.qty || 0) <= 0 ? "Finished" : fq(i, i.qty))}</span>`, lowAt(i) ? esc(fq(i, lowAt(i))) : ""])) + '<p class="hint">Tell the manager or storekeeper so they can restock.</p>' : empty("Nothing is low right now.") });
  }
  S.invChip = "low"; S.invGo = true;
  if (location.hash !== "#inventory") location.hash = "#inventory"; else applyInvFilter();
}
function applyInvFilter() {
  if (!S.invGo || !$("#i-f")) return; S.invGo = false;
  $("#i-f").value = ""; $("#i-q").value = ""; RENDER.inventory();
  $("#i-l").closest(".card").scrollIntoView({ behavior: "smooth", block: "start" }); $(`#i-ch [data-c="${S.invChip || "low"}"]`)?.focus({ preventScroll: true });
}
function voiceBtn() {
  const b = $("#voice"); if (!b) return;
  b.textContent = "Voice alerts: " + (voiceOn() ? "on" : "off");
  b.hidden = !seesStock();
  const n = $("#notif"); if (n) n.hidden = !seesStock() || !("Notification" in window) || Notification.permission !== "default";
}
$("#voice").onclick = () => { try { localStorage.setItem("sv-voice", voiceOn() ? "off" : "on"); } catch (e) { } voiceBtn(); if (voiceOn()) speak("Voice alerts are on."); };
$("#notif").onclick = () => Notification.requestPermission().then(voiceBtn);

/* ---------- Shared bits ---------- */
const empty = (t) => `<p class="empty">${t}</p>`;
const kpi = (l, v, s) => `<div class="kpi"><small>${l}</small><b>${v}</b><span>${s || ""}</span></div>`;
const bars = (list, fmt = money, max = 10) => {
  const L = list.slice(0, max), t = Math.max(1, ...L.map((x) => x[1]));
  return L.length ? `<div class="bars">${L.map(([k, v]) => `<div><div class="l"><span>${esc(k)}</span><b>${fmt(v)}</b></div><div class="bar"><i style="width:${Math.round(v / t * 100)}%"></i></div></div>`).join("")}</div>` : empty("Nothing recorded in this period.");
};
const grp = (arr, kf, vf) => { const m = {}; arr.forEach((x) => { const k = kf(x); m[k] = (m[k] || 0) + (+vf(x) || 0); }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
const moneyOut = () => {
  const m = { cash: 0, pos: 0, transfer: 0 };
  S.dp.filter((p) => p.type === "out" && m[p.method] != null).forEach((p) => (m[p.method] += +p.amount || 0));
  [...S.pur, ...S.exp].forEach((x) => { if (x.pay) ["cash", "pos", "transfer"].forEach((k) => (m[k] += +x.pay[k] || 0)); else { const k = /transfer/i.test(x.method) ? "transfer" : /pos/i.test(x.method) ? "pos" : "cash"; m[k] += +(x.total ?? x.amount) || 0; } });
  return m;
};
const payText = (o) => ["cash", "pos", "transfer"].filter((k) => o.pay?.[k] > 0).map((k) => `${PLAB[k]} ${money(o.pay[k])}`).join(" · ");
function payBadge(o) {
  if (o.status === "void") return '<span class="b grey">Cancelled</span>';
  return `<span class="b ok">Paid · ${esc(o.method || "")}</span>`;
}
const itemsText = (o) => (o.items || []).map((i) => `${i.qty} × ${i.name}`).join(", ") + (o.packs ? `, ${o.packs} × pack` : "") + (o.delivFee ? ", delivery" : "");
const typeBadge = (o) => `<span class="b ${o.type === "delivery" ? "warn" : o.type === "takeaway" ? "info" : "grey"}">${o.ticket ? "No. " + esc(o.ticket) + " · " : ""}${OTN[o.type || "eatin"]}${o.delivBy ? " · " + esc(o.delivBy) : ""}${o.customer ? " · " + esc(o.customer) : ""}</span>`;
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
  S.dp.filter((p) => p.type === "in" && m[p.method] != null).forEach((p) => (m[p.method] += +p.amount || 0));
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
  <image href="${S.set?.signature || SIG}" x="64" y="64" width="72" height="50" preserveAspectRatio="xMidYMid meet"/>
  <text x="100" y="127" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="600" fill="#1E3A8A">${esc(fDate(d))}</text>
  <text x="100" y="142" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="800" fill="#1E3A8A">${esc(fTime(d))} WAT</text>
</svg>`;
}
function showReceipt(o, copy) {
  const st = o.status === "void" ? "CANCELLED" : (o.balance || 0) <= 0 ? "PAID" : (o.paid || 0) > 0 ? "PART PAID" : "NOT PAID";
  const P = S.set || {};
  $("#rc").innerHTML = `<div class="rh"><b>${esc((P.name || "Savoria").toUpperCase())}</b>${P.address ? `<div class="mute">${esc(P.address)}</div>` : ""}${P.phone ? `<div class="mute">${esc(P.phone)}</div>` : ""}</div>
    ${copy ? `<p class="copy">COPY · reprinted ${esc(fDT(new Date()))} by ${esc(byName())}</p>` : ""}
    ${o.ticket ? `<div class="tk"><span>ORDER</span><b>${esc(o.ticket)}</b><span>${esc((OTN[o.type] || "Eat in").toUpperCase())}${o.delivBy ? " · " + esc(o.delivBy) : ""}</span></div>` : ""}<div>Receipt <b>${esc(o.no)}</b><br>${esc(fDT(o.at))}<br>Served by: ${esc(o.byName || "")}${o.note ? "<br>" + esc(o.note) : ""}${o.customer ? "<br>Customer: " + esc(o.customer) : ""}${o.phone ? "<br>Phone: " + esc(o.phone) : ""}${o.address ? "<br>Deliver to: " + esc(o.address) : ""}</div>
    <table><thead><tr><th>Item</th><th class="n">Qty</th><th class="n">Price</th><th class="n">Amount</th></tr></thead><tbody>
    ${(o.items || []).map((i) => `<tr><td>${esc(i.name)}${i.promo ? `<br><small>${esc(i.promo)} (normally ${money(i.std)})</small>` : ""}</td><td class="n">${i.qty}</td><td class="n">${money(i.price)}</td><td class="n">${money(i.qty * i.price)}</td></tr>`).join("")}
    ${o.packs ? `<tr><td>Takeaway pack</td><td class="n">${o.packs}</td><td class="n">${money(o.packFee / o.packs)}</td><td class="n">${money(o.packFee)}</td></tr>` : ""}
    ${o.delivFee ? `<tr><td>Delivery (${esc(o.delivBy || "")})</td><td class="n">1</td><td class="n">${money(o.delivFee)}</td><td class="n">${money(o.delivFee)}</td></tr>` : ""}</tbody></table>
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
addEventListener("afterprint", () => document.body.classList.remove("p-rc", "p-rp", "p-eod"));

/* =====================================================================
   DASHBOARD
   ===================================================================== */
const SHELL = {}, RENDER = {};
SHELL.dashboard = () => { $("#p-dashboard").innerHTML = '<div id="dash" style="display:grid;gap:1.5rem"></div>';
  $("#dash").addEventListener("click", (e) => { if (e.target.closest("[data-low]")) { e.preventDefault(); showLow(); }
    if (e.target.closest("[data-chk]")) { e.preventDefault(); S.invChip = "chk"; S.invGo = true; location.hash = "#inventory"; } }); };
// Side-by-side figures for every branch (shown when "All branches" is selected)
function brCompare() {
  if (!(S.br === "all" && multiBr())) return "";
  const B = (x, b) => (x.branch || "main") === b, raw = (k) => S.raw[k] || [];
  const R = brList().map((b) => { const O = raw("orders").filter((o) => B(o, b.id) && o.status !== "void"), sl = sum(O, (o) => o.total);
    const ex = sum(raw("exp").filter((x) => B(x, b.id)), (x) => x.amount), pu = sum(raw("pur").filter((x) => B(x, b.id)), (x) => x.total);
    const miss = sum(raw("wo").filter((w) => B(w, b.id) && w.units > 0), (w) => w.value), till = sum(raw("tills").filter((t) => B(t, b.id) && t.status === "closed"), (t) => t.variance || 0);
    return { b, n: O.length, sl, ex, pu, miss, till, v: raw("orders").filter((o) => B(o, b.id) && o.status === "void").length }; });
  const top = Math.max(...R.map((r) => r.sl));
  return `<div class="card"><h2>Branches compared</h2><p class="mute" style="margin:-.5rem 0 1rem">${esc(range().txt)}. Pick one branch at the top to see its full detail.</p>
    ${tbl(["Branch", "#Sales", "#Orders", "#Expenses", "#Purchases", "#Food lost or missing", "#Till differences", "#Cancelled", ""], R.map((r) => [`<b>${esc(r.b.name)}</b>${r.b.location ? `<br><small>${esc(r.b.location)}</small>` : ""}`, money(r.sl), r.n, money(r.ex), money(r.pu),
      r.miss ? `<span class="b warn">${money(r.miss)}</span>` : money(0), r.till ? `<span class="b ${r.till < 0 ? "bad" : "info"}">${money(r.till)}</span>` : "Balanced", r.v, r.sl === top && r.sl > 0 ? '<span class="b ok">Top sales</span>' : ""]).concat([["<b>All branches</b>", `<b>${money(sum(R, (r) => r.sl))}</b>`, sum(R, (r) => r.n), money(sum(R, (r) => r.ex)), money(sum(R, (r) => r.pu)), money(sum(R, (r) => r.miss)), money(sum(R, (r) => r.till)), sum(R, (r) => r.v), ""]]))}</div>`;
}
RENDER.dashboard = () => {
  const O = sales(), s = sum(O, (o) => o.total), n = O.length, M = moneyIn(), got = M.cash + M.pos + M.transfer;
  const ex = sum(S.exp, (x) => x.amount), pu = sum(S.pur, (x) => x.total);
  const low = S.inv.filter(isLow), voids = S.orders.filter((o) => o.status === "void");
  const counter = cooked().filter((m) => (m.posQty || 0) > 0 || (m.kitchenQty || 0) > 0);
  const slow = curB() ? waitList().filter((o) => mins(o.at) >= 15) : [];
  const al = [
    slow.length && `<a class="alert" href="#collect">${slow.length} paid order${slow.length > 1 ? "s have" : " has"} waited 15 minutes or more</a>`,
    S.inv.some((i) => perishIssues(i).length) && `<a class="alert" href="#inventory" data-chk>${S.inv.filter((i) => perishIssues(i).length).length} perishable item${S.inv.filter((i) => perishIssues(i).length).length > 1 ? "s need" : " needs"} checking (fresh meat or fish)</a>`,
    low.length && `<a class="alert" href="#inventory" data-low>${low.length} item${low.length > 1 ? "s" : ""} low or finished</a>`,
    goodsDebts().length && `<a class="alert" href="#purchases">${goodsDebts().length} paid deliver${goodsDebts().length > 1 ? "ies are" : "y is"} still owed by suppliers</a>`,
    S.debts.some((d) => d.status === "open" && d.type === "out") && `<a class="alert" href="#debts">We owe ${money(sum(S.debts.filter((d) => d.status === "open" && d.type === "out"), (d) => d.balance))}</a>`,
    S.debts.some((d) => d.status === "open" && d.type === "in") && `<a class="alert" href="#debts">Owed to us ${money(sum(S.debts.filter((d) => d.status === "open" && d.type === "in"), (d) => d.balance))}</a>`,
    voids.length && `<a class="alert" href="#orders">${voids.length} cancelled sale${voids.length > 1 ? "s" : ""} in this period</a>`
  ].filter(Boolean);
  const best = grp(O.flatMap((o) => o.items || []), (i) => i.name, (i) => i.qty);
  $("#dash").innerHTML = `<p class="mute">${esc(range().txt)} · ${esc(S.br === "all" ? "All branches" : brName(curB()))}</p>${brCompare()}
  <div class="alerts">${al.length ? al.join("") : '<span class="alert good">Nothing needs attention right now</span>'}</div>
  <div class="kpis">
    ${kpi("Sales", money(s), n ? `${n} sale${n > 1 ? "s" : ""} · average ${money(s / n)}` : "No sales yet")}
    ${n ? kpi("Eat in · Takeaway · Delivery", OTYPES.map(([k]) => O.filter((o) => (o.type || "eatin") === k).length).join(" · "), OTYPES.map(([k, l]) => `${l} ${money(sum(O.filter((o) => (o.type || "eatin") === k), (o) => o.total))}`).join(" · ")) : ""}
    ${kpi("Money received", money(got), `Cash ${money(M.cash)} · POS ${money(M.pos)} · Transfer ${money(M.transfer)}`)}
    ${kpi("Expenses", money(ex), S.exp.length + " recorded")}
    ${kpi("Purchases", money(pu), S.pur.length + " recorded")}
    ${kpi("Food ready at counter", money(sum(counter, (m) => (m.posQty || 0) * m.price)), "Value at selling price")}
    ${kpi("Low or finished stock", low.length, low.length ? "Restock soon" : "All fine")}
  </div>
  <div class="cols">
    <div class="card"><h2>Latest sales</h2><div class="tw">${S.orders.length ? `<table><thead><tr><th>Receipt</th><th>Items</th><th class="n">Total</th><th>Payment</th></tr></thead><tbody>
      ${S.orders.slice(0, 10).map((o) => `<tr class="${o.status === "void" ? "void" : ""}"><td><b>${esc(o.no)}</b><br><small>${fTime(o.at)} · ${esc(o.byName || "")}${esc(brTag(o))}</small><br>${typeBadge(o)}</td><td>${esc(itemsText(o))}</td><td class="n">${money(o.total)}</td><td>${payBadge(o)}</td></tr>`).join("")}
      </tbody></table>` : empty("No sales in this period.")}</div></div>
    <div style="display:grid;gap:1.5rem;align-content:start">
      <div class="card"><h2>Low or finished stock</h2>${low.length ? `<table><tbody>${low.slice(0, 8).map((i) => `<tr><td>${esc(i.name + brTag(i))}</td><td class="n"><span class="b ${(+i.qty || 0) <= 0 ? "bad" : "warn"}">${esc((+i.qty || 0) <= 0 ? "Finished" : fq(i, i.qty))}</span></td></tr>`).join("")}</tbody></table>${low.length > 8 ? `<p class="mute" style="margin-top:.6rem"><a href="#inventory">See all ${low.length}</a></p>` : ""}` : empty("Everything is above its alert level.")}</div>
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
    else if (t.dataset.del) { S.cart.delete(t.dataset.del); S.packs = null; RENDER.sales(); }
    else if (t.dataset.ot) { S.otype = t.dataset.ot; S.packs = null; RENDER.sales(); $(`#cart [data-ot=${t.dataset.ot}]`)?.focus(); }
    else if (t.dataset.pk) { S.packs = Math.max(0, bill().packs + +t.dataset.pk); RENDER.sales(); $(`#cart [data-pk="${t.dataset.pk}"]`)?.focus(); }
    else if (t.dataset.dby) { S.dby = t.dataset.dby; S.dfee = null; RENDER.sales(); $(`#cart [data-dby="${t.dataset.dby}"]`)?.focus(); }
    else if (t.id === "c-df") modal({ title: "Delivery fee", submit: "Use this fee",
      body: `<label>Delivery fee the customer pays (₦)<input name="v" type="number" min="0" step="50" value="${bill().deliv}"></label><p class="hint">Type 0 if the delivery app (Chowdeck, Glovo) collects the fee itself.</p>`,
      onSubmit: (f) => { S.dfee = Math.max(0, Math.round(num(f.v.value))); RENDER.sales(); } });
    else if (t.id === "c-clear") { if (S.cart.size && confirm("Clear this order?")) { resetOrder(); RENDER.sales(); } }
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
  q <= 0 ? S.cart.delete(id) : S.cart.set(id, q); S.packs = null;
  RENDER.sales();
}
const cartLines = () => [...S.cart].map(([id, qty]) => ({ m: menuItem(id), qty })).filter((x) => x.m);
const cartTotal = () => sum(cartLines(), (x) => x.qty * (+x.m.sell || 0));
// Takeaway pack stock item: the one chosen in settings, else an item called "Takeaway packs"
const packItem = (b = curB()) => { const id = S.set?.packInv; let i = id ? inv(id, b) : null;
  return i || S.invAll.find((x) => (x.branch || "main") === b && x.active !== false && /takeaway pack/i.test(x.name)) || null; };
// One pack per plate of cooked food (pieces of chicken or fish go in the same pack); at least one if any cooked food
const autoPacks = () => { const C = cartLines().filter((x) => x.m.kind === "cooked"); return sum(C.filter((x) => !/piece|fish/.test(x.m.unit || "plate")), (x) => x.qty) || (C.length ? 1 : 0); };
// The full bill: food + takeaway packs + delivery fee
function bill() {
  const CL = cartLines(), food = Math.round(cartTotal()), t = S.otype || "eatin", away = t !== "eatin";
  const packs = away ? Math.max(0, S.packs ?? autoPacks()) : 0, pp = Math.round(+S.set?.packPrice || 0), packFee = packs * pp;
  const dby = S.dby || DELIV[0], deliv = t === "delivery" ? Math.max(0, Math.round(S.dfee ?? (dby === "Own rider" ? +S.set?.delivFee || 0 : 0))) : 0;
  return { CL, food, t, packs, pp, packFee, dby, deliv, total: food + packFee + deliv };
}
const resetOrder = () => { S.cart.clear(); S.otype = "eatin"; S.packs = null; S.dby = null; S.dfee = null; };
// Today's order numbers restart at 1 each morning, per branch
const nextTicket = () => 1 + Math.max(0, ...(S.today || []).filter((o) => (o.branch || "main") === curB()).map((o) => +o.ticket || 0));
const tNo = (o) => (o.ticket ? "No. " + o.ticket : o.no);
RENDER.sales = () => {
  $("#p-sales .pos").hidden = !curB(); $("#br-need") && ($("#br-need").hidden = !!curB());
  if (!curB()) { if (!$("#br-need")) $("#p-sales").insertAdjacentHTML("afterbegin", '<div class="card" id="br-need"><h2>Choose a branch</h2><p class="mute">Sales are recorded per branch. Pick the branch at the top of the page to start selling.</p></div>'); $("#tillbar").hidden = true; return; }
  $("#tillbar").hidden = false;
  const items = activeMenu(), cats = [...new Set(items.map((m) => m.cat || "Other"))].sort(catSort);
  if (S.cat !== "All" && !cats.includes(S.cat)) S.cat = "All";
  $("#cats").innerHTML = ["All", ...cats].map((c) => `<button type="button" class="chip" data-c="${esc(c)}" aria-pressed="${c === S.cat}">${esc(c)}</button>`).join("");
  const L = items.filter((m) => S.q ? (m.name + " " + (m.cat || "")).toLowerCase().includes(S.q) : (S.cat === "All" || (m.cat || "Other") === S.cat))
    .sort((a, b) => (blocking() ? (avail(b) > 0) - (avail(a) > 0) : 0) || catSort(a.cat || "", b.cat || "") || a.name.localeCompare(b.name));
  $("#foods").innerHTML = L.length ? L.map((m) => {
    const a = avail(m), inC = S.cart.get(m.id) || 0, out = blocking() && a <= 0;
    const at = m.kind === "cooked" ? (a > 0 ? `${a} left at counter` : "Not at counter yet") : m.kind === "stock" ? (a > 0 ? `${a} in store` : "Out of stock") : "";
    return `<button type="button" class="food${inC ? " sel" : ""}" data-id="${m.id}"${out ? " disabled" : ""} aria-label="${esc(m.name)}, ${money(m.sell)} per ${esc(m.unit || "plate")}${m.promoOn ? ", " + esc(m.promoOn.label || "special price") : ""}${inC ? ", " + inC + " in order" : ""}">
      <span class="fn">${esc(m.name)}</span><span class="fp">${money(m.sell)} <small>/ ${esc(m.unit || "plate")}</small></span>${m.promoOn ? `<span class="promo"><s>${money(m.price)}</s> ${esc(m.promoOn.label || "Special price")} to ${esc(fDate(atYmd(m.promoOn.to)))}</span>` : ""}
      ${at ? `<span class="fa${a <= 5 ? " low" : ""}">${at}</span>` : ""}${inC ? `<span class="q">${inC}</span>` : ""}</button>`;
  }).join("") : empty(S.q ? "No food or drink matches that search." : "No items in this category.");
  const B = bill(), CL = B.CL, tot = B.total, cnt = sum(CL, (x) => x.qty);
  $("#cart").innerHTML = `<div class="ch"><h2>Current order</h2><span class="row"><button type="button" class="lnk" id="c-clear"${CL.length ? "" : " hidden"}>Clear</button><button type="button" class="x cartx" id="c-close" aria-label="Close order">×</button></span></div>
    <div class="otype" role="group" aria-label="How the customer takes the order">${OTYPES.map(([k, n]) => `<button type="button" data-ot="${k}" aria-pressed="${k === B.t}">${n}</button>`).join("")}</div>
    <div class="cl">${CL.length ? CL.map(({ m, qty }) => `<div class="cline"><div><div class="nm">${esc(m.name)}</div><div class="pr">${money(m.sell)} per ${esc(m.unit || "plate")}${m.promoOn ? ` · <span class="promo-t">${esc(m.promoOn.label || "Special price")}</span>` : ""}</div></div>
      <div class="lt">${money(qty * m.sell)}</div>
      <div class="qty"><button type="button" data-dec="${m.id}" aria-label="One less ${esc(m.name)}">−</button><span aria-live="polite">${qty}</span><button type="button" data-inc="${m.id}" aria-label="One more ${esc(m.name)}">+</button></div>
      <div style="text-align:right"><button type="button" class="lnk" data-del="${m.id}">Remove</button></div></div>`).join("") : empty("Tap a food or drink to add it.")}</div>
    ${CL.length && B.t !== "eatin" ? `<div class="cx">
      <div class="cxl"><span>Takeaway packs${B.pp ? ` <small class="mute">${money(B.pp)} each</small>` : ""}</span><span class="qty"><button type="button" data-pk="-1" aria-label="One less pack">−</button><span aria-live="polite">${B.packs}</span><button type="button" data-pk="1" aria-label="One more pack">+</button></span><b>${B.pp ? money(B.packFee) : "Free"}</b></div>
      ${B.t === "delivery" ? `<div class="cxl"><span>Delivered by</span><span class="chips sm" role="group" aria-label="Delivered by">${DELIV.map((d) => `<button type="button" class="chip" data-dby="${esc(d)}" aria-pressed="${d === B.dby}">${esc(d)}</button>`).join("")}</span></div>
      <div class="cxl"><span>Delivery fee</span><button type="button" class="lnk" id="c-df">Change</button><b>${money(B.deliv)}</b></div>` : ""}</div>` : ""}
    <div class="cf">${B.packFee || B.deliv ? `<div class="mute" style="display:flex;justify-content:space-between;font-size:.9rem"><span>Food and drinks</span><span>${money(B.food)}</span></div>` : ""}<div class="total"><span>${cnt} item${cnt === 1 ? "" : "s"} · ${OTN[B.t]}</span><b>${money(tot)}</b></div>
    <button type="button" class="btn block" id="c-pay"${CL.length ? "" : " disabled"} style="min-height:52px;font-size:1.05rem">Take payment · ${money(tot)}</button></div>`;
  $("#cartbar").textContent = CL.length ? `View order · ${OTN[B.t]} · ${cnt} item${cnt === 1 ? "" : "s"} · ${money(tot)}` : "Order is empty";
  $("#cartbar").hidden = !CL.length;
  tillBar();
  $("#c-close").hidden = innerWidth > 1100;
};

/* ---------- Till (cash drawer) sessions ---------- */
function tillBar() {
  const b = $("#tillbar"); if (!b) return; const t = S.till;
  b.className = "tillbar" + (t ? " open" : "");
  b.innerHTML = t ? `<span><b>Till open</b> since ${esc(fShort(t.at))} · starting cash ${money(t.float)}</span><span class="sp"></span><button class="btn ghost sm" id="t-close">Close till</button>`
    : `<span><b>Till is closed.</b> Open your till and count the starting cash before you sell.</span><span class="sp"></span><button class="btn sm" id="t-open">Open till</button>`;
  $("#t-open") && ($("#t-open").onclick = openTill); $("#t-close") && ($("#t-close").onclick = closeTill);
}
function openTill() {
  if (!needBr()) return;
  modal({
    title: "Open till", submit: "Open till",
    body: `<p class="mute">Count the cash in the drawer before the first sale. This is your starting cash (float). At closing, the system works out how much cash, POS and transfer you should have.</p>
      <label>Starting cash in the drawer (₦)<input name="f" type="number" min="0" step="1" value="0"></label>`,
    onSubmit: async (f) => {
      const bt = writeBatch(db), ref = doc(col("tills"));
      bt.set(ref, { status: "open", float: Math.round(num(f.f.value)), ...stamp0() });
      await commit(bt); toast("Till open. You can sell now.");
    }
  });
}
async function tillSales(t) {
  const s = await getDocs(query(col("orders"), where("tillId", "==", t.id)));
  return rows(s);
}
async function closeTill(t0) {
  const t = t0 && t0.id ? t0 : S.till; if (!t) return;
  let O; try { O = await tillSales(t); } catch (e) { return toast("Could not load this till's sales. Check the internet and try again.", true); }
  const ok = O.filter((o) => o.status !== "void"), exp = { cash: t.float + sum(ok, (o) => o.pay?.cash), pos: sum(ok, (o) => o.pay?.pos), transfer: sum(ok, (o) => o.pay?.transfer) };
  modal({
    title: "Close till", submit: "Close till", wide: true,
    body: `${t.by !== S.u.uid ? `<div class="note warn">You are closing ${esc(t.byName)}'s till in ${esc(brName(t.branch))}. Count the drawer with a witness.</div>` : ""}<div class="sum"><div><span>Sales on this till</span><b>${ok.length} · ${money(sum(ok, (o) => o.total))}</b></div><div><span>Cancelled on this till</span><span>${O.length - ok.length}</span></div></div>
      <p class="mute">Count the money and type what you actually have. Don't look at the expected figures first; they show after you type.</p>
      <div class="grid2"><label>Cash counted in the drawer (₦)<input name="c" type="number" min="0" step="1"></label><label>POS total from the POS machine's end-of-day slip (₦)<input name="p" type="number" min="0" step="1"></label></div>
      <label>Transfers confirmed in the bank app (₦)<input name="t" type="number" min="0" step="1"></label>
      <div class="tw" id="tc-x"></div><label>Note <span class="hint">(explain any difference)</span><input name="n" maxlength="140"></label>`,
    onOpen: (f) => {
      const up = () => { if ([f.c, f.p, f.t].some((i) => i.value === "")) { $("#tc-x").innerHTML = ""; return; }
        const got = { cash: num(f.c.value), pos: num(f.p.value), transfer: num(f.t.value) };
        $("#tc-x").innerHTML = tbl(["", "#Expected", "#Counted", "#Difference"], ["cash", "pos", "transfer"].map((k) => { const d = got[k] - exp[k]; return [PLAB[k] + (k === "cash" ? " (incl. starting cash)" : ""), money(exp[k]), money(got[k]), `<span class="b ${d < 0 ? "bad" : d > 0 ? "info" : "ok"}">${d === 0 ? "Balanced" : (d > 0 ? "+" : "") + money(d)}</span>`]; })); };
      f.oninput = up;
    },
    onSubmit: async (f) => {
      if ([f.c, f.p, f.t].some((i) => i.value === "")) fail("Type the cash, POS and transfer amounts (0 if none).");
      const got = { cash: Math.round(num(f.c.value)), pos: Math.round(num(f.p.value)), transfer: Math.round(num(f.t.value)) };
      const variance = got.cash + got.pos + got.transfer - exp.cash - exp.pos - exp.transfer;
      if (variance && !f.n.value.trim()) fail("There is a difference of " + money(variance) + ". Write a note explaining it.");
      const bt = writeBatch(db);
      bt.update(doc(db, "tills", t.id), { status: "closed", closedBy: S.u.uid, closedByName: byName(), closedAt: serverTimestamp(), counted: got, expected: exp, variance, sales: ok.length, total: sum(ok, (o) => o.total), note: f.n.value.trim() });
      if (variance) lg(bt, "Till closed with difference", `${t.byName}${t.by !== S.u.uid ? " (closed by " + byName() + ")" : ""}: ${money(variance)} · ${f.n.value.trim()}`);
      await commit(bt); toast(variance ? `Till closed. Difference ${money(variance)} recorded.` : "Till closed and balanced.");
    }
  });
}

function charge() {
  if (!needBr()) return;
  const B = bill(), CL = B.CL, total = B.total; if (!CL.length) return;
  if (!S.till) return toast("Open your till first (button above the menu).", true);
  const ticket = nextTicket(), app = B.t === "delivery" && B.dby !== "Own rider";
  $("#cart").classList.remove("open");
  modal({
    title: "Take payment", submit: "Complete sale", wide: true,
    body: `<div class="sum"><div class="big"><span>Amount to pay</span><span>${money(total)}</span></div><div class="mute"><span class="b info">${OTN[B.t]} · Order No. ${ticket}</span> ${esc(CL.map((x) => x.qty + " × " + x.m.name).join(", "))}${B.packs ? ` · ${B.packs} takeaway pack${B.packs > 1 ? "s" : ""}${B.packFee ? " " + money(B.packFee) : ""}` : ""}${B.deliv ? ` · delivery ${money(B.deliv)}` : ""}</div></div>
    ${app ? `<div class="note">${esc(B.dby)} order: if the app pays you later, choose <b>Transfer</b> and type the app's order number as the reference.</div>` : ""}
    <fieldset style="border:0;display:grid;gap:.5rem"><legend style="font-weight:600;margin-bottom:.5rem">How is the customer paying?</legend>
      <div class="methods">${METHODS.map((m, i) => `<label><input type="radio" name="method" value="${m[0]}"${i === 0 ? " checked" : ""}><span>${m[1]}</span></label>`).join("")}</div></fieldset>
    <div class="grid2">
      <label data-f="cash">Cash received (₦)<input name="cash" type="number" min="0" step="1" inputmode="numeric"></label>
      <label data-f="pos">POS amount (₦)<input name="pos" type="number" min="0" step="1" inputmode="numeric"></label>
      <label data-f="transfer">Transfer amount (₦)<input name="transfer" type="number" min="0" step="1" inputmode="numeric"></label>
    </div>
    <div class="grid2"><label data-f="ref">Transfer or POS reference <span class="hint">(optional)</span><input name="ref" maxlength="40"></label>
      <label>Customer's name <span class="hint">(optional, called out when the food is ready)</span><input name="cn" maxlength="40" placeholder="e.g. Chioma"></label></div>
    ${B.t === "delivery" ? `<div class="grid2"><label>Customer's phone${B.dby === "Own rider" ? "" : ' <span class="hint">(optional)</span>'}<input name="ph" type="tel" maxlength="20" inputmode="tel"></label><label>Delivery address${B.dby === "Own rider" ? "" : ' <span class="hint">(optional)</span>'}<input name="ad" maxlength="120"></label></div>` : ""}
    <label>Note <span class="hint">(optional, e.g. no pepper, Table 4)</span><input name="note" maxlength="80"></label>
    <div class="sum" id="psum" aria-live="polite"></div>`,
    onOpen: (f) => {
      const fields = ["cash", "pos", "transfer"];
      const meth = () => METHODS.find((m) => m[0] === f.method.value);
      const setM = () => {
        const m = meth(); fields.forEach((k) => { $(`[data-f=${k}]`, f).hidden = !m[2].includes(k); f[k].value = ""; });
        $("[data-f=ref]", f).hidden = !m[2].some((k) => k !== "cash");
        if (m[2].length === 1) f[m[2][0]].value = total;
        calc(); f[m[2][0]].focus();
      };
      const calc = () => {
        const m = meth(), v = Object.fromEntries(fields.map((k) => [k, m[2].includes(k) ? Math.round(num(f[k].value)) : 0]));
        const non = v.pos + v.transfer, cashKept = Math.max(0, Math.min(v.cash, total - non)), change = Math.max(0, v.cash - cashKept);
        const paid = Math.min(total, cashKept + non), short = total - paid;
        $("#psum").innerHTML = `<div><span>Paid</span><b>${money(paid)}</b></div>${change ? `<div class="big"><span>Change to give</span><span>${money(change)}</span></div>` : ""}
          ${non > total ? `<div class="err">POS + transfer is more than the bill.</div>` : ""}
          ${short > 0 ? `<div class="big" style="color:var(--bad)"><span>Still to pay</span><span>${money(short)}</span></div>` : ""}`;
        return { ...v, non, cashKept, change, paid, short };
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
      if (c.short > 0) fail(`The customer has paid ${money(c.paid)}. ${money(c.short)} is still to pay. Savoria does not sell on credit.`);
      if (B.t === "delivery" && B.dby === "Own rider" && (!f.ph.value.trim() || !f.ad.value.trim())) fail("Type the customer's phone and delivery address for the rider.");
      for (const { m: it, qty } of cartLines()) if (blocking() && qty > avail(it)) fail(`Only ${avail(it)} of ${it.name} available now. Reduce the order.`);
      const now = new Date(), no = "SV" + ymd(now).slice(2).replace(/-/g, "") + "-" + hhmm(now) + "-" + Math.random().toString(36).slice(2, 5).toUpperCase();
      const bt = writeBatch(db), ref = doc(col("orders"));
      const items = cartLines().map(({ m: it, qty }) => {
        const line = { id: it.id, name: it.name, qty, price: Math.round(+it.sell || 0), unit: it.unit || "plate" };
        if (it.promoOn) { line.std = Math.round(+it.price || 0); line.promo = it.promoOn.label || "Special price"; }
        if (it.kind === "cooked") bt.update(doc(db, "menu", it.id), qUpd({ pos: -qty }));
        if (it.kind === "stock" && it.invId && inv(it.invId)) {
          const i = inv(it.invId), q = qty * (+it.usePer || 1), t = takeOut(i, q);   // the drink item of this branch   // drinks come from the fridge first, then the store
          bt.update(doc(db, "inventory", i.id), t.upd); line.took = t.took; line.cost = Math.round(q * costUse(i));
        }
        return line;
      });
      // Takeaway packs come out of the pack stock, so packs are accounted for like everything else
      let packCost = 0, packTook = null, packId = "";
      const pi = B.packs ? packItem() : null;
      if (pi) { const t = takeOut(pi, B.packs); bt.update(doc(db, "inventory", pi.id), t.upd); packTook = t.took; packId = pi.id; packCost = Math.round(B.packs * costUse(pi)); }
      const o = { no, ticket, type: B.t, items, food: B.food, total, pay: { cash: c.cashKept, pos: c.pos, transfer: c.transfer }, tendered: c.cash, change: c.change, paid: total, balance: 0,
        method: m[1], ref: f.ref.value.trim(), note: f.note.value.trim(), customer: f.cn.value.trim(), status: "done", day: ymd(now), tillId: S.till?.id || "",
        served: S.set?.handover === false, ...stamp0() };
      if (B.packs) Object.assign(o, { packs: B.packs, packFee: B.packFee, packCost, packId, packTook });
      if (B.t === "delivery") Object.assign(o, { delivBy: B.dby, delivFee: B.deliv, phone: f.ph.value.trim(), address: f.ad.value.trim() });
      bt.set(ref, o);
      await commit(bt);
      resetOrder(); RENDER.sales();
      $("#dlg").close(); showReceipt({ ...o, id: ref.id, at: now });
      return false;
    }
  });
}

/* =====================================================================
   WAITING ORDERS: paid orders waiting to be handed over (counter screen + TV screen for customers)
   Paid → "Ready, call" (number shown and called out) → "Collected" (customer has the food)
   ===================================================================== */
const mins = (a, b = new Date()) => Math.max(0, Math.round((b - a) / 60000));
const waitList = () => (S.today || []).filter((o) => (o.branch || "main") === curB() && o.status === "done" && o.served === false).sort((a, b) => a.at - b.at);
// Calls the number out loud through the device speaker (works even when stock voice alerts are off)
const callOut = (o) => { if (!("speechSynthesis" in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(`Order number ${o.ticket}${o.customer ? ", " + o.customer : ""}. Your order is ready.`); u.lang = "en-GB"; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) { } };
SHELL.collect = () => {
  $("#p-collect").innerHTML = `<div class="ph noprint"><p class="mute sp" style="margin:0">Paid orders waiting to be handed over. Press <b>Ready</b> when the food is packed or plated: the number is called out and shows on the customer screen. Press <b>Collected</b> when the customer has it.</p>
    <button class="btn ghost" id="cl-all" hidden>Mark all collected</button><button class="btn ghost" id="cl-tv">Customer screen (TV)</button></div>
    <div class="cols"><div class="card"><h2>Being prepared <span class="b grey" id="cl-n1"></span></h2><div class="tks" id="cl-p"></div></div>
    <div class="card"><h2>Ready, waiting for the customer <span class="b ok" id="cl-n2"></span></h2><div class="tks" id="cl-r"></div></div></div>
    <div class="card"><h2>Collected today</h2><p class="mute" id="cl-s" style="margin:-.5rem 0 1rem"></p><div class="tw" id="cl-d"></div></div>`;
  $("#p-collect").onclick = async (e) => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    const o = (S.today || []).find((x) => x.id === b.dataset.id); if (!o) return;
    if (b.dataset.k === "call") return callOut(o);
    const upd = b.dataset.k === "ready" ? { ready: true, readyAt: serverTimestamp(), readyBy: S.u.uid } : { served: true, servedAt: serverTimestamp(), servedBy: S.u.uid, servedByName: byName() };
    b.disabled = true; const bt = writeBatch(db); bt.update(doc(db, "orders", o.id), upd);
    try { await commit(bt); if (b.dataset.k === "ready") callOut(o); else toast(`Order No. ${o.ticket} collected`); }
    catch (x) { b.disabled = false; toast(x.message, true); }
  };
  $("#cl-tv").onclick = tvOpen;
  // End of the day: clear orders that were handed over but never tapped (up to 400 at a time)
  $("#cl-all").onclick = () => { const W = waitList(); if (!W.length) return;
    modal({ title: "Mark all collected", submit: `Mark ${W.length} collected`, body: `<p>Mark all <b>${W.length}</b> waiting order${W.length > 1 ? "s" : ""} in ${esc(brName(curB()))} as collected? Use this only when the customers already have their food. Your name and the time are recorded on each one.</p>`,
      onSubmit: async () => { for (let i = 0; i < W.length; i += 400) { const bt = writeBatch(db); W.slice(i, i + 400).forEach((o) => bt.update(doc(db, "orders", o.id), { served: true, servedAt: serverTimestamp(), servedBy: S.u.uid, servedByName: byName() })); await commit(bt); }
        toast(`${W.length} orders marked collected`); } }); };
};
const tkCard = (o) => { const w = mins(o.at), late = w >= 15;
  return `<article class="tk2${o.ready ? " rdy" : ""}" aria-label="Order number ${o.ticket}">
    <div class="tkh"><b class="tkn">${esc(o.ticket || "?")}</b><span class="b ${o.type === "delivery" ? "warn" : o.type === "takeaway" ? "info" : "grey"}">${OTN[o.type || "eatin"]}${o.delivBy ? " · " + esc(o.delivBy) : ""}</span><span class="sp"></span><span class="b ${late ? "bad" : "grey"}">${w} min</span></div>
    ${o.customer ? `<div class="tkc">${esc(o.customer)}</div>` : ""}
    <ul>${(o.items || []).map((i) => `<li><b>${i.qty}</b> × ${esc(i.name)}</li>`).join("")}${o.packs ? `<li><b>${o.packs}</b> × takeaway pack</li>` : ""}</ul>
    ${o.note ? `<div class="note" style="padding:.4rem .6rem">${esc(o.note)}</div>` : ""}${o.address ? `<small>Deliver to: ${esc(o.address)}${o.phone ? " · " + esc(o.phone) : ""}</small>` : ""}
    <div class="row">${o.ready ? `<button class="btn ghost sm" data-k="call" data-id="${o.id}">Call again</button>` : `<button class="btn sm" data-k="ready" data-id="${o.id}">Ready · call No. ${esc(o.ticket)}</button>`}<button class="btn ${o.ready ? "" : "ghost "}sm" data-k="served" data-id="${o.id}">Collected</button></div></article>`; };
RENDER.collect = () => {
  if (!curB()) { $("#cl-p").innerHTML = empty("Choose a branch at the top of the page."); $("#cl-r").innerHTML = ""; $("#cl-d").innerHTML = ""; return; }
  const W = waitList(), P = W.filter((o) => !o.ready), R = W.filter((o) => o.ready);
  $("#cl-n1").textContent = P.length; $("#cl-n2").textContent = R.length; $("#cl-all").hidden = !W.length;
  $("#cl-p").innerHTML = P.length ? P.map(tkCard).join("") : empty("No orders being prepared.");
  $("#cl-r").innerHTML = R.length ? R.map(tkCard).join("") : empty("No orders waiting for customers.");
  const D = (S.today || []).filter((o) => (o.branch || "main") === curB() && o.status === "done" && o.served === true && o.servedAt).map((o) => ({ ...o, sv: toD(o.servedAt) })).sort((a, b) => b.sv - a.sv);
  const avg = D.length ? Math.round(sum(D, (o) => mins(o.at, o.sv)) / D.length) : 0;
  $("#cl-s").textContent = D.length ? `${D.length} order${D.length > 1 ? "s" : ""} handed over · average wait ${avg} min from payment to collection` : "";
  $("#cl-d").innerHTML = D.length ? tbl(["Order", "Type", "Items", "Paid at", "Collected at", "#Wait", "Handed over by"], D.slice(0, 40).map((o) => [`<b>No. ${esc(o.ticket)}</b>${o.customer ? "<br><small>" + esc(o.customer) + "</small>" : ""}`, OTN[o.type || "eatin"], esc(itemsText(o)), fTime(o.at), fTime(o.sv), `${mins(o.at, o.sv)} min`, esc(o.servedByName || "")])) : empty("Nothing collected yet today.");
  tvPaint();
};
// Customer screen: big numbers on a TV or a second screen facing the customers
function tvOpen() {
  if (!curB()) return toast("Choose a branch first.", true);
  let tv = $("#tv"); if (!tv) { document.body.insertAdjacentHTML("beforeend", `<div id="tv" role="dialog" aria-modal="true" aria-label="Customer order screen" tabindex="-1"></div>`); tv = $("#tv"); }
  tv.hidden = false; tvPaint(); tv.focus(); tv.requestFullscreen?.().catch(() => {});
  tv.onkeydown = (e) => { if (e.key === "Escape") tvClose(); };
  tv.onclick = (e) => { if (e.target.closest("#tv-x")) tvClose(); };
}
function tvClose() { const tv = $("#tv"); if (!tv) return; tv.hidden = true; if (document.fullscreenElement) document.exitFullscreen?.(); $("#cl-tv")?.focus(); }
addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && $("#tv") && !$("#tv").hidden) tvClose(); });
function tvPaint() {
  const tv = $("#tv"); if (!tv || tv.hidden) return;
  const W = waitList(), P = W.filter((o) => !o.ready), R = W.filter((o) => o.ready);
  const nums = (L) => L.map((o) => `<span>${esc(o.ticket)}</span>`).join("") || '<em>None yet</em>';
  tv.innerHTML = `<header><b>${esc(S.set?.name || "Savoria")}</b><button type="button" id="tv-x" class="btn ghost sm">Close (Esc)</button></header>
    <div class="tvc"><section><h2>Preparing</h2><div class="tvn">${nums(P)}</div></section><section class="go"><h2>Ready · please collect</h2><div class="tvn">${nums(R)}</div></section></div>
    <footer>Listen for your number. Show your receipt when you collect.</footer>`;
}

/* =====================================================================
   SALES HISTORY (every receipt; reprint, cancel, export)
   ===================================================================== */
SHELL.orders = () => {
  $("#p-orders").innerHTML = `<div class="ph"><input type="search" id="o-q" placeholder="Search receipt, order no., food, customer or staff" style="max-width:420px" aria-label="Search sales">
    <select id="o-f" style="width:auto" aria-label="Status"><option value="">All sales</option><option value="done">Completed</option><option value="void">Cancelled</option></select>
    <select id="o-m" style="width:auto" aria-label="Payment method"><option value="">All payment methods</option>${METHODS.map((m) => opt(m[1])).join("")}</select>
    <select id="o-t" style="width:auto" aria-label="Order type"><option value="">Eat in, takeaway and delivery</option>${OTYPES.map(([k, n]) => opt(k, n)).join("")}</select>
    <span class="sp"></span><button class="btn ghost" id="o-x">Export to spreadsheet (CSV)</button></div>
    <p class="mute" id="o-s"></p><div class="card"><div class="tw" id="o-l"></div></div>`;
  ["#o-q", "#o-f", "#o-m", "#o-t"].forEach((s) => ($(s).oninput = RENDER.orders));
  $("#o-l").onclick = (e) => {
    const t = e.target.closest("button"); if (!t) return;
    const o = S.orders.find((x) => x.id === t.dataset.id); if (!o) return;
    if (t.dataset.a === "r") showReceipt(o, true); else if (t.dataset.a === "v") voidSale(o); else if (t.dataset.a === "p") payFixDlg(o);
  };
  $("#o-x").onclick = () => {
    const r = [["Receipt", "Order no.", "Type", "Date", "Time (WAT)", "Served by", "Customer", "Items", "Packs", "Pack charge", "Delivered by", "Delivery fee", "Total", "Cash", "POS", "Transfer", "Method", "Reference", "Status", "Cancelled by", "Cancel reason"]];
    oList().forEach((o) => r.push([o.no, o.ticket || "", OTN[o.type || "eatin"], ymd(o.at), fTime(o.at), o.byName, o.customer || "", itemsText(o), o.packs || 0, o.packFee || 0, o.delivBy || "", o.delivFee || 0, o.total, o.pay?.cash || 0, o.pay?.pos || 0, o.pay?.transfer || 0, o.method || "", o.ref || "", o.status === "void" ? "Cancelled" : "Completed", o.voidByName || "", o.voidReason || ""]));
    csv(r, `sales_${range().f}_to_${range().to}.csv`);
  };
};
function oList() {
  const q = ($("#o-q")?.value || "").trim().toLowerCase(), f = $("#o-f")?.value, m = $("#o-m")?.value, t = $("#o-t")?.value;
  return S.orders.filter((o) => (!q || [o.no, o.ticket ? "no. " + o.ticket : "", o.byName, o.note, o.customer, itemsText(o)].join(" ").toLowerCase().includes(q))
    && (!m || o.method === m) && (!t || (o.type || "eatin") === t) && (!f || (f === "void" ? o.status === "void" : o.status !== "void")));
}
RENDER.orders = () => {
  const L = oList(), ok = L.filter((o) => o.status !== "void");
  $("#o-s").textContent = `${range().txt} · ${L.length} sale${L.length === 1 ? "" : "s"} · ${money(sum(ok, (o) => o.total))} (cancelled sales left out of total)`;
  $("#o-l").innerHTML = L.length ? `<table><thead><tr><th>Receipt</th><th>Items</th><th class="n">Total</th><th>Payment</th><th>Served by</th><th></th></tr></thead><tbody>
    ${L.map((o) => `<tr class="${o.status === "void" ? "void" : ""}"><td><b>${esc(o.no)}</b><br><small>${fShort(o.at)}${o.note ? " · " + esc(o.note) : ""}</small><br>${typeBadge(o)}</td><td>${esc(itemsText(o))}</td>
    <td class="n">${money(o.total)}</td>
    <td>${payBadge(o)}<br><small>${esc(payText(o))}</small>${(o.fixes || []).length ? `<br><span class="b warn">Payment corrected</span><br><small>${(o.fixes || []).map((x) => `${esc(x.from)} → ${esc(x.to)} by ${esc(x.byName)} (${fShort(new Date(x.at))}): ${esc(x.reason)}`).join("<br>")}</small>` : ""}${o.status === "void" ? `<br><small>By ${esc(o.voidByName || "")}: ${esc(o.voidReason || "")}</small>` : ""}</td><td>${esc(o.byName || "")}</td>
    <td><div class="row"><button class="btn ghost sm" data-a="r" data-id="${o.id}">Receipt</button>${payFixOK(o) ? `<button class="btn ghost sm" data-a="p" data-id="${o.id}">Fix payment</button>` : ""}${o.status !== "void" && can("void") ? `<button class="btn danger sm" data-a="v" data-id="${o.id}">Cancel sale</button>` : ""}</div></td></tr>`).join("")}</tbody></table>` : empty("No sales match. Change the search or the date range.");
};
// Who may correct a sale's payment method: the owner any time; others with "Fix pay" for someone else's sale while its till is still open
const tillOpen = (o) => !!o.tillId && (S.tillsAll || []).some((t) => t.id === o.tillId && t.status === "open");
const payFixOK = (o) => o.status !== "void" && can("payfix") && (OWNER || (o.by !== S.u.uid && tillOpen(o)));
function payFixDlg(o) {
  const total = o.total, cur = METHODS.find((m) => m[1] === o.method) || METHODS[0];
  modal({
    title: "Fix payment for " + esc(o.no), submit: "Save correction", wide: true,
    body: `<div class="sum"><div class="big"><span>Sale total</span><span>${money(total)}</span></div><div class="mute">${esc(itemsText(o))} · served by ${esc(o.byName || "")}, ${fShort(o.at)}</div></div>
      <p>Recorded as <b>${esc(o.method || "")}</b> (${esc(payText(o))}). Choose how the customer really paid. The amount stays the same; only the method changes. The correction is recorded with your name, the time and the reason, and shows on the sale.</p>
      ${!tillOpen(o) ? '<div class="note warn">This till is already closed. Its closing figures will not change, but sales and cash reports will use the corrected method.</div>' : ""}
      <fieldset style="border:0;display:grid;gap:.5rem;padding:0"><legend style="font-weight:600;margin-bottom:.5rem">How did the customer pay?</legend>
      <div class="methods">${METHODS.map((m) => `<label><input type="radio" name="method" value="${m[0]}"${m[0] === cur[0] ? " checked" : ""}><span>${m[1]}</span></label>`).join("")}</div></fieldset>
      <div class="grid2"><label data-f="a"><span id="pf-a">Amount</span><input name="a" type="number" min="0" step="1"></label><label data-f="b"><span id="pf-b">Rest</span><input name="b" type="number" readonly tabindex="-1"></label></div>
      <label>Transfer or POS reference <span class="hint">(optional)</span><input name="ref" maxlength="40" value="${esc(o.ref || "")}"></label>
      <label>Reason<select name="r"><option value="">Choose a reason</option><option>Wrong payment button pressed</option><option>Customer changed how they paid</option><option>Transfer or POS failed, paid another way</option><option>Other</option></select></label>
      <label>Details<input name="d" maxlength="120" placeholder="e.g. Customer showed transfer alert, GTBank"></label>`,
    onOpen: (f) => {
      const up = (reset) => { const m = METHODS.find((x) => x[0] === f.method.value), two = m[2].length > 1;
        $("[data-f=b]", f).hidden = !two; $("#pf-a").textContent = `${PLAB[m[2][0]]} amount (₦)`; if (two) $("#pf-b").textContent = `${PLAB[m[2][1]]} amount (₦)`;
        if (reset) f.a.value = two ? Math.round(o.pay?.[m[2][0]] || 0) || "" : total;
        f.a.readOnly = !two; f.b.value = two ? Math.max(0, total - Math.round(num(f.a.value))) : ""; };
      f.addEventListener("change", (e) => { if (e.target.name === "method") up(true); }); f.a.oninput = () => up(false); up(true);
    },
    onSubmit: async (f) => {
      const m = METHODS.find((x) => x[0] === f.method.value), a = Math.round(num(f.a.value)), pay = { cash: 0, pos: 0, transfer: 0 };
      if (m[2].length > 1) { if (!(a > 0 && a < total)) fail(`Enter the ${PLAB[m[2][0]]} part (more than ₦0 and less than ${money(total)}).`); pay[m[2][0]] = a; pay[m[2][1]] = total - a; } else pay[m[2][0]] = total;
      if (["cash", "pos", "transfer"].every((k) => (o.pay?.[k] || 0) === pay[k])) fail("That is how it is already recorded. Choose a different method or amounts.");
      if (!f.r.value) fail("Choose a reason."); if (f.r.value === "Other" && !f.d.value.trim()) fail("Explain the reason.");
      const reason = f.r.value + (f.d.value.trim() ? ": " + f.d.value.trim() : ""), was = `${o.method} (${payText(o)})`, now = `${m[1]} (${payText({ pay })})`;
      const bt = writeBatch(db);
      bt.update(doc(db, "orders", o.id), { method: m[1], pay, tendered: pay.cash, change: 0, ref: f.ref.value.trim(),
        fixes: [...(o.fixes || []), { from: was, to: now, reason, by: S.u.uid, byName: byName(), at: Date.now() }] });
      lg(bt, "Corrected payment method", `${o.no} · ${money(total)} · ${was} → ${now} · ${reason}`);
      await commit(bt); toast("Payment corrected");
    }
  });
}
function voidSale(o) {
  modal({
    title: "Cancel sale " + esc(o.no), submit: "Cancel this sale", danger: true,
    body: `<div class="note warn">Cancelling puts the food back at the counter, the drinks${o.packs ? " and takeaway packs" : ""} back where they came from, and removes ${money(o.total)} from sales. It is recorded with your name and the time, and the owner can see it. Refund the customer the same way they paid.</div>
      <p>${esc(itemsText(o))}</p>
      <label>Reason<select name="r"><option value="">Choose a reason</option><option>Customer changed their mind</option><option>Wrong item entered</option><option>Entered twice by mistake</option><option>Payment failed</option><option>Other</option></select></label>
      <label>Details<input name="d" maxlength="120" placeholder="Explain briefly"></label>`,
    onSubmit: async (f) => {
      if (!f.r.value) fail("Choose a reason."); if (f.r.value === "Other" && !f.d.value.trim()) fail("Explain the reason.");
      const reason = f.r.value + (f.d.value.trim() ? ": " + f.d.value.trim() : ""), bt = writeBatch(db);
      bt.update(doc(db, "orders", o.id), { status: "void", voidReason: reason, voidBy: S.u.uid, voidByName: byName(), voidAt: serverTimestamp() });
      (o.items || []).forEach((i) => {
        const m = menuItem(i.id); if (!m) return;
        if (m.kind === "cooked") bt.update(doc(db, "menu", m.id), qUpd({ pos: i.qty }, o.branch || "main"));
        if (m.kind === "stock" && m.invId && inv(m.invId, o.branch || "main")) {
          const q = i.qty * (+m.usePer || 1), upd = { qty: increment(q) };
          OFFSTORE.forEach((l) => { if (i.took?.[l]) upd["cold." + l] = increment(i.took[l]); });
          bt.update(doc(db, "inventory", inv(m.invId, o.branch || "main").id), upd);
        }
      });
      if (o.packId && o.packs && invExact(o.packId)) { const upd = { qty: increment(o.packs) }; OFFSTORE.forEach((l) => { if (o.packTook?.[l]) upd["cold." + l] = increment(o.packTook[l]); }); bt.update(doc(db, "inventory", o.packId), upd); }
      lg(bt, "Cancelled sale", `${o.no} · ${money(o.total)} · ${reason}`);
      await commit(bt); toast("Sale cancelled");
    }
  });
}

/* =====================================================================
   KITCHEN: cooking, moving food to the counter, write-offs and counts
   ===================================================================== */
SHELL.kitchen = () => {
  const step = (n, t, d) => `<li><b>${n}</b><span><strong>${t}</strong>${d}</span></li>`;
  $("#p-kitchen").innerHTML = `<ol class="flow" aria-label="How food moves">
      ${step(1, "Cook", "Chef records what was cooked. Ingredients come out of stock.")}
      ${step(2, "In the kitchen", "Cooked food waits here, counted in plates.")}
      ${step(3, "Send to counter", "Plates handed to the counter, with who received them.")}
      ${step(4, "Sell", "Each sale takes plates off the counter.")}
      ${step(5, "Close and count", "Count what is left. Anything missing is recorded with its value.")}</ol>
    <div class="ph noprint">${can("kitchen") ? '<button class="btn" id="k-cook">1. Record cooking</button>' : ""}${can("counter") ? '<button class="btn" id="k-move">3. Send food to counter</button><button class="btn ghost" id="k-count">5. Count food at counter</button>' : ""}${can("writeoff") ? '<button class="btn ghost" id="k-wo">Write off food</button>' : ""}</div>
    <div class="card"><h2>Cooked food right now</h2><p class="mute" style="margin:-.5rem 0 1rem"><b>In kitchen</b> = cooked but not yet sent out. <b>At counter</b> = ready to sell. The Sales screen can only sell what is at the counter.</p><div class="tw" id="k-bal"></div></div>
    <div class="card"><h2>Cooking records</h2><p class="mute" id="k-rt" style="margin:-.5rem 0 1rem"></p><div class="tw" id="k-prod"></div></div>
    <div class="card"><h2>Sent to counter</h2><div class="tw" id="k-trf"></div></div>
    <div class="card"><h2>Write-offs and counter counts</h2><div class="tw" id="k-wol"></div></div>`;
  $("#k-cook") && ($("#k-cook").onclick = cookDlg); $("#k-move") && ($("#k-move").onclick = moveDlg); $("#k-wo") && ($("#k-wo").onclick = woDlg); $("#k-count") && ($("#k-count").onclick = countDlg);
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
    <td><small>${esc((p.ings || []).map((i) => `${i.name} ${r2(i.qty)} ${i.useUnit}${i.from && i.from !== "store" ? " (" + LOCN[i.from].toLowerCase() + ")" : ""}`).join(", "))}</small></td><td class="n">${money(p.cost)}</td><td class="n">${money(p.expected)}</td><td>${esc(p.byName)}</td></tr>`).join("")}</tbody></table>` : empty("No cooking recorded in this period.");
  $("#k-trf").innerHTML = S.trf.length ? `<table><thead><tr><th>Time</th><th>Food</th><th class="n">Quantity</th><th class="n">Value</th><th>Sent by</th><th>Received at counter by</th></tr></thead><tbody>
    ${S.trf.map((t) => `<tr><td>${fShort(t.at)}</td><td><b>${esc(t.name)}</b></td><td class="n">${r2(t.units)} ${esc(t.unit)}s${t.containers ? `<br><small>${r2(t.containers)} ${esc(t.container)}</small>` : ""}</td><td class="n">${money(t.value)}</td><td>${esc(t.byName)}</td><td>${esc(t.receiver || "")}</td></tr>`).join("")}</tbody></table>` : empty("Nothing moved to the counter in this period.");
  $("#k-wol").innerHTML = S.wo.length ? `<table><thead><tr><th>Time</th><th>Food</th><th>Type</th><th class="n">Quantity</th><th class="n">Value</th><th>Reason</th><th>By</th></tr></thead><tbody>
    ${S.wo.map((w) => `<tr><td>${fShort(w.at)}</td><td><b>${esc(w.name)}</b></td><td>${w.kind === "count" ? (w.units > 0 ? '<span class="b bad">Missing at count</span>' : '<span class="b info">Extra at count</span>') : `<span class="b warn">Write-off (${esc(w.from)})</span>`}</td>
    <td class="n">${r2(Math.abs(w.units))}</td><td class="n">${money(Math.abs(w.value))}</td><td>${esc(w.reason)}</td><td>${esc(w.byName)}</td></tr>`).join("")}</tbody></table>` : empty("No write-offs or counts in this period.");
};
const ingOpts = (sel) => '<option value="">Choose item</option>' + S.inv.filter((i) => i.active !== false && i.cat !== "Drinks").map((i) => opt(i.id, i.name, i.id === sel)).join("");
const locText = (i) => LOCS.map(([k, n]) => [n, locQ(i, k)]).filter((x, j) => j === 0 || x[1] > 0).map(([n, q]) => `${n}: ${fq(i, q)}`).join(" · ");
const bestLoc = (i, q = 0, ord = LOCS.map(([k]) => k)) => ord.find((k) => locQ(i, k) >= q && locQ(i, k) > 0) || ord.find((k) => locQ(i, k) > 0) || ord[0];
const cookLine = (id = "", q = "") => `<div class="ln ln5"><label>Item<select name="ii">${ingOpts(id)}</select></label><label><span class="u">Amount</span><input name="iq" type="number" min="0" step="any" value="${q}"></label>
  <label>Taken from<select name="if">${LOCS.map(([k, n]) => opt(k, n)).join("")}</select></label><span class="hint av" style="align-self:center"></span><button type="button" class="rm" aria-label="Remove ingredient">✕</button></div>`;
function cookRefresh(root, pick) {
  $$(".ings .ln", root).forEach((l) => {
    const i = inv(l.querySelector("select").value), fr = l.querySelector("select[name=if]");
    l.querySelector(".u").textContent = i ? `Amount (${useUnit(i)})` : "Amount";
    l.querySelector(".av").textContent = i ? locText(i) : "";
    if (i && (pick || l.dataset.item !== i.id)) fr.value = bestLoc(i, num(l.querySelector("input[name=iq]").value), COOK_ORDER);
    l.dataset.item = i ? i.id : "";
  });
}
// Record cooking for several foods at once. Each food is its own block with its recipe ingredients;
// a summary at the bottom adds up plates, value and the ingredients taken from each place.
function cookDlg() {
  if (!needBr()) return;
  const C = cooked(); if (!C.length) return toast("No cooked foods on the menu yet.", true);
  const foodBlock = (mid) => `<div class="sup ckf"><div class="ckh"><b class="ckn"></b><button type="button" class="btn ghost sm ck-rm">Remove this food</button></div>
    <div class="grid2"><label>Food cooked<select name="m">${C.map((m) => opt(m.id, m.name, m.id === mid)).join("")}</select></label>
    <label><span class="ck-c">How many containers?</span><input name="c" type="number" min="0.25" step="0.25" value="1"></label></div>
    <div class="note ck-x" aria-live="polite"></div>
    <div><b>Ingredients used</b> <span class="hint">from this food's recipe. Change any amount to what was really used.</span></div>
    <div class="lines ings"></div><div><button type="button" class="btn ghost sm ck-ai">+ Add ingredient</button></div></div>`;
  const read = (B) => { const m = menuItem(B.querySelector("[name=m]").value), c = num(B.querySelector("[name=c]").value);
    const ings = $$(".ings .ln", B).map((l) => ({ id: l.querySelector("select").value, q: num(l.querySelector("input[name=iq]").value), fr: l.querySelector("select[name=if]").value })).filter((x) => x.id && x.q > 0);
    return { m, c, units: r2(c * (+m.perC || 0)), ings, cost: sum(ings, (x) => x.q * costUse(inv(x.id))) }; };
  modal({
    title: "Record cooking", submit: "Save cooking record", wide: true,
    body: `<p class="hint" style="margin:0">Add every food cooked in this batch. Each food takes its ingredients from its recipe, and you can change any amount and say where it was taken from (store, kitchen, fridge or freezer). Everything is deducted from Inventory when you save.</p>
      <div id="ckfs" style="display:grid;gap:1rem">${foodBlock(C[0].id)}</div>
      <div><button type="button" class="btn" id="ck-af">+ Add another food</button></div>
      <div id="ck-sum" aria-live="polite"></div>`,
    onOpen: (f) => {
      const box = $("#ckfs");
      const fill = (B) => { const m = menuItem(B.querySelector("[name=m]").value), c = num(B.querySelector("[name=c]").value);
        B.querySelector(".ck-c").textContent = `How many ${m.container || "cooler"}s?`;
        B.querySelector(".ings").innerHTML = (m.recipe || []).map((r) => cookLine(inv(r.inv)?.id || "", r2(r.qty * c))).join("") || cookLine();
        $$(".ings .ln", B).forEach((l, k) => { const r = (m.recipe || [])[k]; if (r) l.dataset.base = r.qty; });
        cookRefresh(B, true); };
      const scale = (B) => { const c = num(B.querySelector("[name=c]").value);   // new container count: rescale recipe lines nobody edited
        $$(".ings .ln", B).forEach((l) => { if (l.dataset.base && !l.dataset.ed) l.querySelector("input[name=iq]").value = r2(+l.dataset.base * c); }); cookRefresh(B, true); };
      const calc = () => {
        const Bs = $$(".ckf", box), R = Bs.map(read), seen = {};
        const er = f.closest("dialog")?.querySelector(".err"); if (er) er.textContent = "";
        Bs.forEach((B, k) => { const x = R[k], dup = seen[x.m.id]; seen[x.m.id] = 1;
          B.querySelector(".ckn").textContent = `Food ${k + 1}: ${x.m.name}`; B.querySelector(".ck-rm").hidden = Bs.length < 2; B.classList.toggle("bad", !!dup);
          const cx = B.querySelector(".ck-x"), ch = dup ? `<b>${esc(x.m.name)}</b> is already listed above. Remove this one, or change it to another food. <button type="button" class="btn danger sm ck-rm" style="margin-left:.5rem">Remove this one</button>` : `Expected <b>${x.units} ${esc(x.m.unit || "plate")}s</b> (${r2(x.c)} ${esc(x.m.container || "cooler")} × ${r2(x.m.perC || 0)}) · Sales value <b>${money(x.units * x.m.price)}</b>${x.cost ? ` · Ingredient cost ${money(x.cost)} · Expected gain <b>${money(x.units * x.m.price - x.cost)}</b>` : ""}`; if (cx.dataset.h !== ch) { cx.innerHTML = ch; cx.dataset.h = ch; } });
        // all ingredients together, per place, against what is there
        const T = {}; R.forEach((x) => x.ings.forEach((g) => { const k = g.id + "|" + g.fr; T[k] = (T[k] || 0) + g.q; }));
        const rows = Object.entries(T).map(([k, q]) => { const [id, fr] = k.split("|"), i = inv(id), have = locQ(i, fr), ok = q <= have + 1e-9;
          return [esc(i.name), esc(LOCN[fr]), esc(fq(i, q)), esc(fq(i, Math.max(0, have))), ok ? '<span class="b ok">Enough</span>' : `<span class="b bad">Short by ${esc(fq(i, q - have))}</span>${OFFSTORE.concat("store").some((l) => l !== fr && locQ(i, l) > 0) ? `<br><small class="mute">${esc(locText(i))}. Add another line for the rest from there.</small>` : ""}`]; });
        const tv = sum(R, (x) => x.units * x.m.price), tc = sum(R, (x) => x.cost), s2 = {}, seenTwice = R.map((x) => { const d = !!s2[x.m.id]; s2[x.m.id] = 1; return d; });
        const html = `<div class="card" style="padding:1rem;display:grid;gap:1rem"><h3 style="margin:0">Summary of this cooking</h3>
          ${tbl(["Food", "Cooked", "#Plates expected", "#Sales value", "#Ingredient cost", ""], R.map((x, k) => [esc(x.m.name) + (seenTwice[k] ? ' <span class="b bad">Listed twice</span>' : ""), esc(`${r2(x.c)} ${x.m.container || "cooler"}${x.c === 1 ? "" : "s"}`), `${x.units} ${esc(x.m.unit || "plate")}s`, money(x.units * x.m.price), x.cost ? money(x.cost) : "—",
            `<div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost sm" data-ck="e" data-k="${k}">Edit</button>${R.length > 1 ? `<button type="button" class="btn danger sm" data-ck="r" data-k="${k}" aria-label="Remove ${esc(x.m.name)}">Remove</button>` : ""}</div>`]).concat([[`<b>Total (${R.length} food${R.length > 1 ? "s" : ""})</b>`, "", "", `<b>${money(tv)}</b>`, `<b>${money(tc)}</b>`, ""]]))}
          ${rows.length ? `<div><b>Ingredients taken (all foods together)</b>${tbl(["Item", "From", "Taking", "There now", "Check"], rows)}</div>` : ""}</div>`;
        // Only redraw when something changed, so a button press is not lost when a field loses focus
        if ($("#ck-sum").dataset.h !== html) { $("#ck-sum").innerHTML = html; $("#ck-sum").dataset.h = html; }
      };
      const wire = (B) => { fill(B); };
      box.addEventListener("change", (e) => { const B = e.target.closest(".ckf"); if (!B) return;
        if (e.target.name === "m") fill(B); else if (e.target.name === "c") scale(B); else if (e.target.name === "ii") cookRefresh(B); calc(); });
      box.addEventListener("input", (e) => { const l = e.target.closest(".ln"); if (l && e.target.name === "iq") l.dataset.ed = 1; if (e.target.name === "c") scale(e.target.closest(".ckf")); calc(); });
      box.addEventListener("click", (e) => { const B = e.target.closest(".ckf"); if (!B) return;
        if (e.target.closest(".rm")) { e.target.closest(".ln").remove(); calc(); }
        else if (e.target.closest(".ck-ai")) { B.querySelector(".ings").insertAdjacentHTML("beforeend", cookLine()); cookRefresh(B); B.querySelector(".ings .ln:last-child select").focus(); }
        else if (e.target.closest(".ck-rm")) { B.remove(); calc(); } });
      $("#ck-sum").onclick = (e) => { const b = e.target.closest("[data-ck]"); if (!b) return; const B = $$(".ckf", box)[+b.dataset.k]; if (!B) return;
        if (b.dataset.ck === "r") { B.remove(); calc(); toast("Food removed from this cooking record"); }
        else { B.scrollIntoView({ behavior: "smooth", block: "start" }); B.querySelector("[name=c]").focus({ preventScroll: true }); } };
      $("#ck-af").onclick = () => { const used = new Set($$(".ckf [name=m]", box).map((s) => s.value)), next = C.find((m) => !used.has(m.id)) || C[0];
        box.insertAdjacentHTML("beforeend", foodBlock(next.id)); const B = box.lastElementChild; wire(B); calc(); B.querySelector("[name=m]").focus(); B.scrollIntoView({ block: "nearest" }); };
      wire(box.firstElementChild); calc();
    },
    onSubmit: async (f) => {
      const R = $$("#ckfs .ckf", f).map(read), seen = {};
      R.forEach((x) => { if (seen[x.m.id]) fail(`${x.m.name} is listed twice. Put it all in one food block.`); seen[x.m.id] = 1;
        if (!(x.c > 0)) fail(`Enter how many containers of ${x.m.name} were cooked.`);
        if (!(+x.m.perC > 0)) fail(`Set how many ${x.m.unit || "plate"}s one ${x.m.container || "cooler"} of ${x.m.name} gives (Admin settings → Menu and prices).`);
        if (!x.ings.length) fail(`Add at least one ingredient used for ${x.m.name}.`); });
      const T = {}; R.forEach((x) => x.ings.forEach((g) => { const k = g.id + "|" + g.fr; T[k] = (T[k] || 0) + g.q; }));
      Object.entries(T).forEach(([k, q]) => { const [id, fr] = k.split("|"), i = inv(id), have = locQ(i, fr);
        if (q > have + 1e-9) fail(`Not enough ${i.name} in the ${LOCN[fr].toLowerCase()} for all the foods (needs ${fq(i, q)}, has ${fq(i, Math.max(0, have))}). ${locText(i)}. Choose another place, move stock, or record the purchase first.`); });
      const bt = writeBatch(db), batch = doc(col("production")).id;
      R.forEach((x) => { const use = {}; x.ings.forEach((g) => { const k = g.id + "|" + g.fr; use[k] = (use[k] || 0) + g.q; });
        const ings = Object.entries(use).map(([k, q]) => { const [id, fr] = k.split("|"), i = inv(id); return { id, name: i.name, qty: r2(q), useUnit: useUnit(i), from: fr, cost: Math.round(q * costUse(i)) }; });
        bt.set(doc(col("production")), { menuId: x.m.id, name: x.m.name, containers: x.c, container: x.m.container || "cooler", units: x.units, unit: x.m.unit || "plate", ings, cost: sum(ings, (g) => g.cost), expected: Math.round(x.units * x.m.price), batch, ...stamp0() });
        bt.update(doc(db, "menu", x.m.id), qUpd({ kit: x.units })); });
      Object.entries(T).forEach(([k, q]) => { const [id, fr] = k.split("|"); bt.update(doc(db, "inventory", id), takeOut(invExact(id), r2(q), fr).upd); });
      await commit(bt);
      toast(R.length > 1 ? `${R.length} foods recorded: ${R.map((x) => `${x.units} ${x.m.name}`).join(", ")}` : `${R[0].units} ${R[0].m.unit || "plate"}s of ${R[0].m.name} added to the kitchen`);
    }
  });
}
// Send several cooked foods from the kitchen to the counter in one go. Each line is a food; a summary shows what is going.
function moveDlg() {
  if (!needBr()) return;
  const C = cooked().filter((m) => (m.kitchenQty || 0) > 0);
  if (!C.length) return toast("No cooked food is waiting in the kitchen. Record cooking first.", true);
  const line = (mid) => `<div class="sup mvl"><div class="ckh"><b class="mvn"></b><button type="button" class="btn ghost sm mv-rm">Remove</button></div>
    <div class="grid3"><label>Food<select name="m">${C.map((m) => opt(m.id, `${m.name} (${r2(m.kitchenQty)} in kitchen)`, m.id === mid)).join("")}</select></label>
    <label><span class="mv-c">Containers</span><input name="c" type="number" min="0" step="0.25" inputmode="decimal"></label>
    <label><span class="mv-u">Plates</span><input name="u" type="number" min="1" step="1" inputmode="numeric"></label></div><div class="hint mv-x" aria-live="polite"></div></div>`;
  const read = (L) => { const m = menuItem(L.querySelector("[name=m]").value); return { m, c: num(L.querySelector("[name=c]").value) || 0, u: Math.round(num(L.querySelector("[name=u]").value)) }; };
  modal({
    title: "Send food to counter", submit: "Send to counter", wide: true,
    body: `<p class="hint" style="margin:0">Add every food going to the counter now. For each, type the containers (the plates fill in) or type the plates directly. Remove any line added by mistake before you send.</p>
      <div id="mvs" style="display:grid;gap:.8rem">${line(C[0].id)}</div>
      <div><button type="button" class="btn ghost" id="mv-a">+ Add another food</button></div>
      <label>Received at the counter by<input name="r" maxlength="60" placeholder="Name of the person who received it"></label>
      <div id="mv-s" aria-live="polite"></div>`,
    onOpen: (f) => {
      const box = $("#mvs");
      const calc = () => {
        const Ls = $$(".mvl", box), R = Ls.map(read), seen = {};
        Ls.forEach((L, k) => { const x = R[k], dup = seen[x.m.id]; seen[x.m.id] = 1;
          L.querySelector(".mvn").textContent = `Food ${k + 1}: ${x.m.name}`; L.querySelector(".mv-rm").hidden = Ls.length < 2;
          L.querySelector(".mv-c").textContent = `How many ${x.m.container || "cooler"}s`; L.querySelector(".mv-u").textContent = `${x.m.unit || "plate"}s`.replace(/^./, (y) => y.toUpperCase());
          L.classList.toggle("bad", !!dup || x.u > (x.m.kitchenQty || 0));
          L.querySelector(".mv-x").innerHTML = dup ? `<b>${esc(x.m.name)}</b> is already listed above. Remove this line or choose another food.` : x.u > (x.m.kitchenQty || 0) ? `<b style="color:var(--bad)">Only ${r2(x.m.kitchenQty)} in the kitchen.</b>` : `In kitchen: ${r2(x.m.kitchenQty)} · At counter now: ${r2(x.m.posQty || 0)}`; });
        const ok = R.filter((x) => x.u > 0);
        const html = ok.length ? `<div class="card" style="padding:1rem"><h3 style="margin:0 0 .6rem">Going to the counter</h3>${tbl(["Food", "#Quantity", "#Value", "#Kitchen after", "#Counter after", ""], ok.map((x) => [esc(x.m.name), `${x.u} ${esc(x.m.unit || "plate")}s`, money(x.u * x.m.price), r2((x.m.kitchenQty || 0) - x.u), r2((x.m.posQty || 0) + x.u),
          R.length > 1 ? `<button type="button" class="btn danger sm" data-mr="${R.indexOf(x)}" aria-label="Remove ${esc(x.m.name)}">Remove</button>` : ""]).concat([[`<b>Total (${ok.length} food${ok.length > 1 ? "s" : ""})</b>`, "", `<b>${money(sum(ok, (x) => x.u * x.m.price))}</b>`, "", "", ""]]))}</div>` : "";
        if ($("#mv-s").dataset.h !== html) { $("#mv-s").innerHTML = html; $("#mv-s").dataset.h = html; }
      };
      box.addEventListener("change", (e) => { const L = e.target.closest(".mvl"); if (L && e.target.name === "m") { L.querySelector("[name=c]").value = ""; L.querySelector("[name=u]").value = ""; } calc(); });
      box.addEventListener("input", (e) => { const L = e.target.closest(".mvl"); if (L && e.target.name === "c") { const m = menuItem(L.querySelector("[name=m]").value); L.querySelector("[name=u]").value = Math.round(num(e.target.value) * (+m.perC || 0)) || ""; } calc(); });
      box.addEventListener("click", (e) => { if (e.target.closest(".mv-rm")) { e.target.closest(".mvl").remove(); calc(); } });
      $("#mv-s").onclick = (e) => { const b = e.target.closest("[data-mr]"); if (!b) return; $$(".mvl", box)[+b.dataset.mr]?.remove(); calc(); toast("Line removed"); };
      $("#mv-a").onclick = () => { const used = new Set($$(".mvl [name=m]", box).map((x) => x.value)), next = C.find((m) => !used.has(m.id));
        if (!next) return toast("Every food in the kitchen is already listed.");
        box.insertAdjacentHTML("beforeend", line(next.id)); calc(); box.lastElementChild.querySelector("[name=c]").focus(); };
      calc();
    },
    onSubmit: async (f) => {
      const R = $$("#mvs .mvl", f).map(read), seen = {}, rc = f.r.value.trim();
      const ok = R.filter((x) => x.u > 0); if (!ok.length) fail("Enter how many plates of at least one food are going to the counter.");
      R.forEach((x) => { if (seen[x.m.id]) fail(`${x.m.name} is listed twice. Remove one line.`); seen[x.m.id] = 1; if (x.u > (x.m.kitchenQty || 0) + 1e-9) fail(`Only ${r2(x.m.kitchenQty)} ${x.m.name} in the kitchen.`); });
      if (!rc) fail("Enter who received it at the counter.");
      const bt = writeBatch(db), batch = doc(col("transfers")).id;
      ok.forEach((x) => { bt.set(doc(col("transfers")), { menuId: x.m.id, name: x.m.name, units: x.u, unit: x.m.unit || "plate", containers: x.c, container: x.m.container || "cooler", value: Math.round(x.u * x.m.price), receiver: rc, batch, ...stamp0() });
        bt.update(doc(db, "menu", x.m.id), qUpd({ kit: -x.u, pos: x.u })); });
      await commit(bt); toast(ok.length > 1 ? `Sent to counter: ${ok.map((x) => `${x.u} ${x.m.name}`).join(", ")}` : `${ok[0].u} ${ok[0].m.unit || "plate"}s of ${ok[0].m.name} now at the counter`);
    }
  });
}
function woDlg() {
  if (!needBr()) return;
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
      bt.update(doc(db, "menu", m.id), qUpd({ [w === "counter" ? "pos" : "kit"]: -u }));
      await commit(bt); toast("Written off");
    }
  });
}
function countDlg() {
  if (!needBr()) return;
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
        bt.update(doc(db, "menu", m.id), qUpd({ pos: -diff }));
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
  const mv = can("inventory") || can("moves");
  $("#p-inventory").innerHTML = `<div class="ph"><input type="search" id="i-q" placeholder="Search items, e.g. rice, onions, Maggi, Heineken" style="max-width:380px" aria-label="Search inventory">
    <select id="i-f" style="width:auto" aria-label="Filter"><option value="">All categories</option>${INV_CATS.map((c) => opt(c)).join("")}<option value="hidden">Hidden items</option></select>
    <span class="sp"></span>${can("inventory") ? '<button class="btn ghost" id="i-al">Alert levels</button>' : ""}${can("purchases") ? '<button class="btn ghost" id="i-rs" hidden>Restock low items</button>' : ""}${mv ? '<button class="btn ghost" id="i-mv">Move stock</button>' : ""}${can("inventory") || can("purchases") ? '<button class="btn ghost" id="i-sg">Suggested items</button><button class="btn" id="i-add">+ Add item</button>' : ""}</div>
    <div class="kpis" id="i-k"></div>
    <div class="card warnc" id="i-pc" hidden><h2>Perishables to check</h2><p class="mute" style="margin:-.5rem 0 1rem">Fresh meat and fish must be in the freezer, the fridge (up to ${KEEP_DAYS.fridge} days) or the kitchen (same day only). Anything else needs someone to act, so nothing quietly goes missing or spoils.</p><div class="tw" id="i-pl"></div></div>
    <div class="card"><h2>Stock by place</h2><p class="mute" style="margin:-.5rem 0 1rem">Store is the main store room. Kitchen is stock brought in to be cooked soon. Moving stock between places never changes the total.</p>
      <div class="chips" id="i-ch" role="group" aria-label="Show">${[["", "All"], ...LOCS, ["low", "Low"], ["out", "Finished"], ["chk", "Perishables to check"]].map(([k, n]) => `<button type="button" data-c="${k}">${n}</button>`).join("")}</div><div class="tw" id="i-l"></div></div>
    <div class="card"><h2>Stock movements</h2><p class="mute" id="i-mt" style="margin:-.5rem 0 1rem"></p><div class="tw" id="i-m"></div></div>`;
  $("#i-q").oninput = RENDER.inventory; $("#i-f").onchange = RENDER.inventory;
  $("#i-pl").onclick = (e) => { const b = e.target.closest("[data-pa]"); if (!b) return; const i = inv(b.dataset.id), l = b.dataset.l;
    if (b.dataset.pa === "m") moveStockDlg(i, l); else adjDlg(i, { loc: l, q: locQ(i, l), r: "Damaged or spoilt", d: "" }); };
  if ($("#i-rs")) $("#i-rs").onclick = restockDlg; if ($("#i-al")) $("#i-al").onclick = alertDlg;
  $("#i-ch").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; S.invChip = b.dataset.c; RENDER.inventory(); };
  $("#i-add") && ($("#i-add").onclick = () => invDlg()); $("#i-sg") && ($("#i-sg").onclick = suggestDlg);
  $("#i-mv") && ($("#i-mv").onclick = () => moveStockDlg());
  $("#i-l").onclick = (e) => { const t = e.target.closest("button"); if (!t) return; const i = inv(t.dataset.id); if (t.dataset.a === "e") invDlg(i); if (t.dataset.a === "c") adjDlg(i); if (t.dataset.a === "m") moveStockDlg(i); if (t.dataset.a === "h") stockCard(i); };
};
RENDER.inventory = () => {
  const q = $("#i-q").value.trim().toLowerCase(), f = $("#i-f").value, ch = S.invChip || "", place = LOCN[ch] ? ch : "";
  $$("#i-ch button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === ch));
  const L = S.inv.filter((i) => (f === "hidden" ? i.active === false : i.active !== false) && (!q || i.name.toLowerCase().includes(q))
    && (!f || f === "hidden" || i.cat === f)
    && (!ch || (place ? locQ(i, place) > 0 : ch === "low" ? isLow(i) : ch === "chk" ? perishIssues(i).length > 0 : (+i.qty || 0) <= 0)));
  if ($("#i-al")) { const n = S.inv.filter((i) => i.active !== false && alertNeedsLook(i)).length; $("#i-al").textContent = n ? `Alert levels (${n} to check)` : "Alert levels"; }
  if ($("#i-rs")) { const n = lowList().length; $("#i-rs").hidden = !n; $("#i-rs").textContent = `Restock finished & low (${n})`; }
  const PI = S.inv.flatMap((i) => perishIssues(i).map(([l, m]) => [i, l, m]));
  $("#i-pc").hidden = !PI.length; const cb = $('#i-ch [data-c="chk"]'); cb.textContent = "Perishables to check" + (PI.length ? ` (${PI.length})` : "");
  $("#i-pl").innerHTML = PI.length ? tbl(["Item", "Place", "Quantity", "Problem", ""], PI.map(([i, l, m]) => [`<b>${esc(i.name)}</b>${S.br === "all" && multiBr() ? ` <span class="b info">${esc(brName(i.branch))}</span>` : ""}`, esc(LOCN[l]), esc(fq(i, locQ(i, l))), `<span class="errt">${esc(m)}</span>`,
    `<div class="row">${mvOK() ? `<button class="btn sm" data-pa="m" data-id="${i.id}" data-l="${l}">Move</button>` : ""}${can("inventory") ? `<button class="btn ghost sm" data-pa="s" data-id="${i.id}" data-l="${l}">Record spoilt</button>` : ""}</div>`])) : "";
  const act = S.inv.filter((i) => i.active !== false), val = sum(act, (i) => (i.qty || 0) * costUse(i)), low = act.filter(isLow).length;
  const kit = act.filter((i) => locQ(i, "kitchen") > 0).length, cold = act.filter((i) => locQ(i, "fridge") + locQ(i, "freezer") > 0).length;
  $("#i-k").innerHTML = kpi("Items tracked", act.length, "") + kpi("Value in stock", money(val), "At last purchase cost") + kpi("Low or finished", low, low ? "Restock soon" : "All fine") + kpi("In fridge or freezer", cold, kit ? `${kit} waiting in the kitchen` : "");
  const ed = can("inventory"), mv = ed || can("moves"), cell = (i, l) => { const v = locQ(i, l), n = viaNote(i, l), bad = perishIssues(i).some(([x]) => x === l);
    return v ? esc(fq(i, v)) + (n ? `<br><small class="${bad ? "errt" : "mute"}">${esc(n)}</small>` : "") + (bad && !n ? '<br><small class="errt">Check this</small>' : "") : '<span class="mute">—</span>'; };
  const cols = place ? [place] : LOCS.map(([k]) => k);
  $("#i-l").innerHTML = L.length ? `<table><thead><tr><th>Item</th>${cols.map((k) => `<th>${LOCN[k]}</th>`).join("")}<th>Total</th><th>Alert at</th><th>Status</th><th></th></tr></thead><tbody>
    ${L.map((i) => `<tr><td><b>${esc(i.name)}</b><br><small>${S.br === "all" && multiBr() ? `<span class="b info">${esc(brName(i.branch))}</span> ` : ""}${esc(i.cat || "")}${per(i) > 1 ? ` · 1 ${esc(i.unit)} = ${r2(per(i))} ${esc(pl(i.useUnit, per(i)))}${altOf(i).map((x) => ` · 1 ${esc(x.unit)} = ${r2(x.per)} ${esc(pl(i.useUnit, x.per))}`).join("")}` : ""}${i.cost ? ` · ${money(i.cost)} per ${esc(i.unit)}` : ""}</small></td>
      ${cols.map((k) => `<td>${cell(i, k)}</td>`).join("")}<td><b>${esc(fq(i, i.qty || 0))}</b><br><small>${money((i.qty || 0) * costUse(i))}</small></td>
      <td>${lowAt(i) ? esc(fq(i, lowAt(i))) : '<span class="mute">Not set</span>'}</td>
      <td>${(i.qty || 0) <= 0 ? '<span class="b bad">Finished</span>' : isLow(i) ? '<span class="b warn">Low</span>' : '<span class="b ok">OK</span>'}</td>
      ${mv || true ? `<td><div class="row"><button class="btn ghost sm" data-a="h" data-id="${i.id}">History</button>${mv ? `<button class="btn ghost sm" data-a="m" data-id="${i.id}">Move</button>` : ""}${ed ? `<button class="btn ghost sm" data-a="c" data-id="${i.id}">Count</button><button class="btn ghost sm" data-a="e" data-id="${i.id}">Edit</button>` : ""}</div></td>` : ""}</tr>`).join("")}</tbody></table>` : empty(ch === "chk" ? "All perishables are where they should be." : place ? `Nothing in the ${LOCN[place].toLowerCase()} right now.` : ch === "low" ? "Nothing is low right now." : ch === "out" ? "Nothing has finished." : "No items match.");
  // Movements follow the same filters: a place shows only moves into or out of it; search narrows to that item
  const MV = S.mov.filter((m) => (!place || m.from === place || m.to === place) && (!q || (m.name || "").toLowerCase().includes(q)) && (!f || f === "hidden" || inv(m.invId)?.cat === f));
  $("#i-mt").textContent = range().txt + (place ? ` · only moves into or out of the ${LOCN[place].toLowerCase()}` : "");
  $("#i-m").innerHTML = MV.length ? `<table><thead><tr><th>Time</th><th>Item</th><th>Movement</th><th class="n">Quantity</th><th>Before → after</th><th>Note</th><th>By</th></tr></thead><tbody>
    ${MV.map((m) => `<tr><td>${fShort(m.at)}</td><td><b>${esc(m.name)}</b></td><td><span class="mv"><span class="b grey">${esc(LOCN[m.from] || m.from)}</span><span class="arrow" aria-label="to">→</span><span class="b info">${esc(LOCN[m.to] || m.to)}</span></span></td>
    <td class="n"><b>${esc(m.text || r2(m.qty))}</b></td><td>${m.fromBefore ? `<small>${esc(LOCN[m.from])}: ${esc(m.fromBefore)} → <b>${esc(m.fromAfter)}</b><br>${esc(LOCN[m.to])}: ${esc(m.toBefore)} → <b>${esc(m.toAfter)}</b></small>` : ""}</td><td>${esc(m.note || "")}</td><td>${esc(m.byName)}</td></tr>`).join("")}</tbody></table>` : empty(place ? `Nothing was moved into or out of the ${LOCN[place].toLowerCase()} in this period.` : "No stock moved between places in this period.");
};
// Unit picker: a dropdown of common kitchen measures, with "Other" for anything else
const unitSel = (name, val, none) => { const known = UNITS.includes(val) || !val;
  return `<select name="${name}">${none ? opt("", none, !val) : ""}${UNITS.map((u) => opt(u, u, u === val)).join("")}${!known ? opt(val, val, true) : ""}${opt("__other", "Other (type it)…")}</select><input name="${name}_o" maxlength="20" placeholder="Type the unit" hidden style="margin-top:.4rem">`; };
const unitVal = (f, name) => f[name].value === "__other" ? f[name + "_o"].value.trim() : f[name].value;
const unitOther = (f, names) => names.forEach((n) => { const o = f[n + "_o"]; o.hidden = f[n].value !== "__other"; if (!o.hidden) o.focus(); });
// Menu recipes that use this item (matched by name, so it works for every branch's copy)
const recipesUsing = (i) => S.menuRaw.flatMap((m) => (m.recipe || []).filter((r) => (S.invAll.find((x) => x.id === r.inv)?.name || "").toLowerCase() === i.name.toLowerCase()).map((r) => [m, r]));
function invDlg(i) {
  const n = !i; if (n && !needBr()) return; i = i || { cat: "Food stuff", unit: "bag", useUnit: "", per: 1, cost: 0 };
  const hasSmall = per(i) > 1 && i.useUnit && i.useUnit !== i.unit, lowSmall = hasSmall && lowAt(i) % per(i) !== 0;
  modal({
    title: n ? "Add item" : "Edit " + esc(i.name),
    body: `<label>Item name<input name="n" maxlength="60" value="${esc(i.name || "")}" required placeholder="e.g. Beans, Onions, Heineken"></label>
      <label>Category<select name="c">${INV_CATS.map((c) => opt(c, c, c === i.cat)).join("")}</select></label>
      <div class="grid2"><label>Usually bought in${unitSel("u", i.unit)}</label>
      <label>Smaller unit used in the kitchen or bar ${unitSel("uu", hasSmall ? i.useUnit : "", "None (same as bought)")}</label></div>
      <label id="pl">How many <span class="uu"></span> in 1 <span class="ub"></span>?<input name="p" type="number" min="1" step="any" value="${r2(per(i))}"></label>
      <p class="hint">Example: 1 bag of beans = 12 paints; 1 crate of Heineken = 12 bottles; 1 bag of salt = 1,600 tablespoons (1 cup is about 16 tablespoons, 1 tablespoon is 3 teaspoons). Purchases and counts can then use either unit, and the system converts.</p>
      ${n ? "" : '<div id="cv" class="note" hidden aria-live="polite"></div>'}
      <fieldset style="border:0;padding:0;display:grid;gap:.5rem"><legend style="font-weight:600;margin-bottom:.25rem">Also bought in <span class="hint">(optional, e.g. salt by bag or by carton)</span></legend>
        ${[0, 1].map((k) => { const a = altOf(i)[k] || {}; return `<div class="grid2"><label>Other unit<select name="au${k}"><option value="">None</option>${UNITS.map((x) => opt(x, x, x === a.unit)).join("")}</select></label>
        <label>How many <span class="uu"></span> in 1 <span class="aun${k}">${esc(a.unit || "of these")}</span>?<input name="ap${k}" type="number" min="0" step="any" value="${a.per ? r2(a.per) : ""}" data-base="${a.per || ""}"></label></div>`; }).join("")}
        <p class="hint" style="margin:0">Purchases can then use any of these units. For salt: 1 tablespoon is about 18 g, so 1 kg is about 55 tablespoons. A carton of 20 packets of 500 g (10 kg) is about 550 tablespoons. Check the weight on your carton.</p></fieldset>
      <div class="grid2"><label>Alert me when stock falls to<input name="r" type="number" min="0" step="any" value="${lowAt(i) ? r2(lowSmall ? lowAt(i) : lowAt(i) / per(i)) : ""}" placeholder="e.g. 4"></label>
        <label>Alert unit<select name="ru"></select></label></div>
      <label>Cost per <span class="ub"></span> (₦)<input name="k" type="number" min="0" step="1" value="${Math.round(i.cost || 0) || ""}"></label>
      <label style="display:flex;gap:.6rem;font-weight:400;align-items:center"><input type="checkbox" name="ps"${isPerish(i) ? " checked" : ""}> Perishable (fresh meat, fish… spoils if not kept cold). The system watches where it is kept and for how long.</label>
      <label>Usual place when bought<select name="hm">${LOCS.map(([k, v]) => opt(k, v, k === homeOf(i))).join("")}</select></label>
      <p class="hint">Purchases pick this place for you, and you can still change it on any purchase (e.g. fresh chicken going straight to the kitchen to be cooked).</p>
      ${n ? `<div class="grid2"><label>Quantity you have now<input name="q" type="number" min="0" step="any" value="0"></label><label>Kept in<select name="ql">${LOCS.map(([k, v]) => opt(k, v, k === homeOf(i))).join("")}</select></label></div>`
        : `<p class="hint">To change the quantity, use <b>Count</b> so the change is recorded.</p><label style="display:flex;gap:.6rem;font-weight:400"><input type="checkbox" name="h"${i.active === false ? " checked" : ""}> Hide this item (no longer used)</label>`}`,
    onOpen: (f) => {
      const up = (e) => {
        if (e && (e.target.name === "u" || e.target.name === "uu")) unitOther(f, [e.target.name]);
        const u = unitVal(f, "u") || "unit", uu = unitVal(f, "uu"), two = uu && uu !== u;
        $$(".ub", f).forEach((x) => (x.textContent = u)); $$(".uu", f).forEach((x) => (x.textContent = pl(uu || "smaller unit", 2)));
        $("#pl").hidden = !two; [0, 1].forEach((k) => { const a = f["au" + k].value; $(".aun" + k, f).textContent = a || "of these"; f["ap" + k].closest("label").hidden = !a; });
        const cur = f.ru.value || (lowSmall ? "small" : "big");
        f.ru.innerHTML = opt("big", pl(u, 2), cur === "big") + (two ? opt("small", pl(uu, 2), cur === "small") : "");
        if (!n) {   // changing the kitchen measure of an existing item: suggest the number, then show what gets converted
          const ou = hasSmall ? i.useUnit : i.unit, nu = two ? uu : u;
          if (e && e.target.name === "uu" && two && ou !== nu && convRate(ou, nu)) f.p.value = r2(per(i) * convRate(ou, nu));
          const fac = (two ? num(f.p.value) : 1) / per(i), cv = $("#cv");
          [0, 1].forEach((k) => { const x = f["ap" + k]; if (x.dataset.base && !x.dataset.ed && fac > 0) x.value = r2(+x.dataset.base * fac); }); cv.hidden = !(fac > 0 && Math.abs(fac - 1) > 1e-9) && ou === nu;
          if (!cv.hidden) {
            const used = recipesUsing(i), tot = +i.qty || 0;
            cv.innerHTML = `<b>The kitchen measure is changing from ${esc(pl(ou, 2))} to ${esc(pl(nu, 2))}.</b> Stock is converted so nothing is lost: ${esc(r2(tot) + " " + pl(ou, tot))} becomes <b>${esc(r2(tot * fac) + " " + pl(nu, tot * fac))}</b>${S.invAll.filter((x) => x.id !== i.id && x.name.toLowerCase() === i.name.toLowerCase()).length ? " (every branch's stock of this item is converted too)" : ""}.
              ${used.length ? `<div style="margin-top:.75rem"><b>Recipes that use ${esc(i.name)}</b> — amount for one container, in ${esc(pl(nu, 2))}. Already converted; change any to what the kitchen really uses.</div>
              <div class="lines" style="margin-top:.5rem">${used.map(([m, r], k) => `<label class="grid2" style="align-items:center">${esc(m.name)} <span class="hint">(per ${esc(m.container || "cooler")})</span><input name="rq${k}" type="number" min="0" step="any" value="${r2(r.qty * fac)}" data-old="${r.qty}"></label>`).join("")}</div>` : ""}`;
          }
        }
      };
      f.onchange = (e) => { if (e?.target?.name?.startsWith("rq")) return; if (e?.target?.name === "ps" && e.target.checked && f.hm.value === "store") f.hm.value = "freezer"; up(e); };
      f.oninput = (e) => { if (/^ap\d$/.test(e.target.name)) e.target.dataset.ed = 1; if (e.target.name.endsWith("_o") || e.target.name === "p") up(); }; up();
    },
    onSubmit: async (f) => {
      const name = f.n.value.trim(), u = unitVal(f, "u"); let uu = unitVal(f, "uu"), p = num(f.p.value);
      if (!name || !u) fail("Enter the item name and the unit it is bought in.");
      if (!uu || uu === u) { uu = u; p = 1; } if (!(p > 0)) fail("Enter how many " + pl(uu, 2) + " are in one " + u + ".");
      const low = r2(num(f.r.value) * (f.ru.value === "small" ? 1 : p));
      const alt = [0, 1].map((k) => ({ unit: f["au" + k].value, per: r2(num(f["ap" + k].value)) })).filter((a) => a.unit && a.unit !== u && a.unit !== uu);
      alt.forEach((a) => { if (!(a.per > 0)) fail(`Enter how many ${pl(uu, 2)} are in 1 ${a.unit}.`); });
      const d = { name, cat: f.c.value, unit: u, useUnit: uu, per: p, low, reorder: r2(low / p), cost: Math.round(num(f.k.value)), home: f.hm.value, perish: f.ps.checked, alt };
      if (n && S.inv.some((x) => x.name.toLowerCase() === name.toLowerCase())) fail("An item with this name already exists.");
      const bt = writeBatch(db);
      if (n) { const q = r2(num(f.q.value) * p), cold = Object.fromEntries(OFFSTORE.map((k) => [k, f.ql.value === k ? q : 0]));
        bt.set(doc(col("inventory")), { ...d, qty: q, cold, active: true, branch: curB() || "main" }); lg(bt, "Added inventory item", `${name} · opening ${num(f.q.value)} ${u} in ${LOCN[f.ql.value]}`); }
      else {
        const ou = hasSmall ? i.useUnit : i.unit, fac = p / per(i);
        if (Math.abs(fac - 1) > 1e-9 || ou !== uu) {
          // Measure changed: convert stock in every branch, and the recipes that use this item, in one go
          if (!can("prices")) fail("Changing how this item is measured also changes recipes. Ask someone who can change menu prices to do it.");
          if (!(fac > 0)) fail("Enter how many " + pl(uu, 2) + " are in one " + u + ".");
          S.invAll.filter((x) => x.name.toLowerCase() === i.name.toLowerCase()).forEach((x) => {
            const own = x.id === i.id, up2 = { unit: u, useUnit: uu, per: p, qty: r2((+x.qty || 0) * fac) };
            OFFSTORE.forEach((k) => { if (+x.cold?.[k]) up2["cold." + k] = r2(+x.cold[k] * fac); });
            if (own) Object.assign(up2, d, { active: !f.h.checked }); else { up2.low = r2((+x.low || 0) * fac); up2.reorder = d.reorder; up2.alt = alt; }
            bt.update(doc(db, "inventory", x.id), up2); });
          recipesUsing(i).forEach(([m, r], k) => { const v = num(f["rq" + k]?.value ?? r.qty * fac);
            bt.update(doc(db, "menu", m.id), { recipe: (m.recipe || []).map((x) => x === r ? { ...x, qty: r2(v) } : x) }); });
          lg(bt, "Changed how an item is measured", `${name}: ${pl(ou, 2)} → ${pl(uu, 2)} (1 ${u} = ${r2(p)} ${pl(uu, p)}); stock and ${recipesUsing(i).length} recipe(s) converted`);
        } else { bt.update(doc(db, "inventory", i.id), { ...d, active: !f.h.checked }); lg(bt, "Edited inventory item", name); }
      }
      await commit(bt); toast("Saved");
    }
  });
}
// Count one place (store, fridge or freezer) and record any difference
function adjDlg(i, pre) {
  if (!needBr()) return;
  const two = per(i) > 1 && i.useUnit !== i.unit;
  const split = (q) => { const w = two ? Math.floor(q / per(i) + 1e-9) : r2(q); return [w, two ? r2(q - w * per(i)) : 0]; };
  modal({
    title: "Count " + esc(i.name),
    body: `<p class="mute">${esc(locText(i))} · Total ${esc(fq(i, i.qty || 0))}</p>
      <label>Place you counted<select name="l">${LOCS.map(([k, v]) => opt(k, v)).join("")}</select></label>
      <div class="grid2"><label>Full ${esc(pl(i.unit, 2))}<input name="a" type="number" min="0" step="any"></label>
      ${two ? `<label>plus ${esc(pl(i.useUnit, 2))}<input name="b" type="number" min="0" step="any"></label>` : ""}</div>
      <label>Reason<select name="r"><option>Routine stock count</option><option>Damaged or spoilt</option><option>Expired</option><option>Found extra</option><option>Correction of wrong entry</option><option>Other</option></select></label>
      <label>Details<input name="d" maxlength="120"></label><div class="note" id="aj-x"></div>`,
    onOpen: (f) => {
      const fill = () => { const [w, r] = split(Math.max(0, locQ(i, f.l.value))); f.a.value = w; if (two) f.b.value = r; up(); };
      if (pre) setTimeout(() => { f.l.value = pre.loc; const [w, r] = split(pre.q); f.a.value = w; if (two) f.b.value = r; f.r.value = pre.r || "Routine stock count"; f.d.value = pre.d ?? "Counted with camera"; up(); if (pre.r) f.a.focus(); });
      const up = () => { const have = locQ(i, f.l.value), nq = num(f.a.value) * (two ? per(i) : 1) + (two ? num(f.b.value) : 0), d = r2(nq - have);
        $("#aj-x").textContent = `System says ${fq(i, Math.max(0, have))} in the ${LOCN[f.l.value].toLowerCase()}. ` + (d ? `Difference: ${d > 0 ? "+" : ""}${fq(i, d)} (${money(d * costUse(i))})` : "No difference."); };
      f.l.onchange = fill; f.oninput = up; fill();
    },
    onSubmit: async (f) => {
      const l = f.l.value, have = locQ(i, l), nq = r2(num(f.a.value) * (two ? per(i) : 1) + (two ? num(f.b.value) : 0)), d = r2(nq - have);
      if (!d) { toast("No change."); return; }
      if (f.r.value === "Other" && !f.d.value.trim()) fail("Explain the reason.");
      const bt = writeBatch(db), reason = f.r.value + (f.d.value.trim() ? ": " + f.d.value.trim() : "") + ` (${LOCN[l]})`;
      const upd = { qty: r2((+i.qty || 0) + d) }; if (l !== "store") upd["cold." + l] = nq;
      if (have <= 0 && nq > 0) upd["cold.via." + l] = viaRec(i, l, "count", 0);
      bt.set(doc(col("adjustments")), { invId: i.id, name: i.name, loc: l, before: have, after: nq, diff: d, useUnit: useUnit(i), value: Math.round(d * costUse(i)), reason, ...stamp0() });
      bt.update(doc(db, "inventory", i.id), upd);
      lg(bt, "Stock count changed", `${i.name} in ${LOCN[l]}: ${fq(i, Math.max(0, have))} → ${fq(i, nq)} · ${reason}`);
      await commit(bt); toast("Count saved");
    }
  });
}
// Stock card: every movement of one item in the chosen period, newest first
function stockCard(i) {
  const E = [];
  S.pur.forEach((p) => (p.items || []).forEach((x) => { if (x.id === i.id && p.status !== "pending") E.push([p.at, "Purchase", `From ${p.supplier}`, r2(x.qty * x.mult), p.byName]); }));
  S.dp.filter((p) => p.method === "goods").forEach((p) => { const d = S.debts.find((x) => x.id === p.debtId); if (d && (d.items || []).some((x) => x.id === i.id)) E.push([p.at, "Delivery", `Owed goods from ${d.party}`, null, p.byName]); });
  S.prod.forEach((p) => (p.ings || []).forEach((x) => { if (x.id === i.id) E.push([p.at, "Cooking", `${p.name}, ${r2(p.containers)} ${p.container}${x.from && x.from !== "store" ? " (from " + LOCN[x.from].toLowerCase() + ")" : ""}`, -x.qty, p.byName]); }));
  S.orders.forEach((o) => (o.items || []).forEach((x) => { const m = menuItem(x.id); if (m?.kind === "stock" && m.invId === i.id) E.push([o.at, o.status === "void" ? "Sale (cancelled)" : "Sale", `${o.no}${x.took ? " · " + Object.entries(x.took).map(([l, q]) => LOCN[l] + " " + q).join(", ") : ""}`, o.status === "void" ? 0 : -x.qty * (+m.usePer || 1), o.byName]); }));
  S.mov.forEach((m) => { if (m.invId === i.id) E.push([m.at, "Move", `${LOCN[m.from]} → ${LOCN[m.to]}`, 0, m.byName, m.text]); });
  S.adj.forEach((a) => { if (a.invId === i.id) E.push([a.at, "Count", `${a.reason}`, a.diff, a.byName]); });
  E.sort((a, b) => b[0] - a[0]);
  modal({
    title: "Stock card: " + esc(i.name), submit: "", wide: true,
    body: `<div class="sum"><div><span>Now</span><b>${esc(fq(i, i.qty || 0))}</b></div><div><span>Where</span><span>${esc(locText(i))}</span></div></div><p class="mute">${esc(range().txt)}. Change the dates at the top of the page to see other days.</p>
      ${tbl(["Date and time", "What happened", "Details", "#In / out", "By"], E.map(([at, k, d, q, by, txt]) => [esc(fDT(at)), `<b>${k}</b>`, esc(d), q == null ? "" : txt ? esc(txt) + " moved" : q > 0 ? `<span class="b ok">+${esc(fq(i, q))}</span>` : q < 0 ? `<span class="b bad">−${esc(fq(i, -q))}</span>` : "—", esc(by || "")]), "No movement of this item in this period.")}`
  });
}
// Move stock between store, fridge and freezer. The total stays the same.
const mvOK = () => can("inventory") || can("moves");
function moveStockDlg(i0, from0) {
  if (!needBr()) return;
  const L = S.inv.filter((i) => i.active !== false && (+i.qty || 0) > 0); if (!L.length) return toast("There is no stock to move.", true);
  const locSel = (n, v) => `<select name="${n}">${LOCS.map(([k, t]) => opt(k, t, k === v)).join("")}</select>`;
  const mvLine = (id = "", fr = "store", to = "freezer") => `<div class="ln ln7"><label>Item<select name="i">${opt("", "Choose item")}${L.map((i) => opt(i.id, i.name, i.id === id)).join("")}</select></label>
    <label>Quantity<input name="q" type="number" min="0" step="any"></label><label>Unit<select name="u"></select></label>
    <label>From${locSel("fr", fr)}</label><span class="arrow big" aria-hidden="true">→</span><label>To${locSel("to", to)}</label>
    <button type="button" class="rm" aria-label="Remove this item">✕</button><span class="hint av"></span></div>`;
  // Work through the lines in order, so two lines for the same item add up correctly
  const plan = (f) => { const st = {}, out = [];
    $$("#mvs .ln", f).forEach((l, k) => { const i = inv(l.querySelector("[name=i]").value); if (!i) return;
      const U = unitsOf(i), j = Math.min(+l.querySelector("[name=u]").value || 0, U.length - 1), q = r2(num(l.querySelector("[name=q]").value) * U[j][1]);
      const fr = l.querySelector("[name=fr]").value, to = l.querySelector("[name=to]").value;
      st[i.id] ||= Object.fromEntries(LOCS.map(([x]) => [x, locQ(i, x)]));
      const b = { ...st[i.id] }; if (q > 0 && fr !== to) { st[i.id][fr] = r2(st[i.id][fr] - q); st[i.id][to] = r2(st[i.id][to] + q); }
      out.push({ k, l, i, q, fr, to, b, a: { ...st[i.id] } }); });
    return out; };
  modal({
    title: "Move stock", submit: "Move all", wide: true,
    body: `<p class="hint">Add a line for each item you are moving. Each line can have its own places; a new line copies the places from the line above. The total of each item never changes, only where it is kept.</p>
      <div class="lines" id="mvs">${from0 ? mvLine(i0.id, from0, { store: "freezer", kitchen: "freezer", fridge: "kitchen", freezer: "kitchen" }[from0]) : mvLine(i0?.id || "", i0 && locQ(i0, "store") <= 0 ? bestLoc(i0) : "store", i0?.cat === "Drinks" ? "fridge" : "freezer")}</div>
      <div><button type="button" class="btn ghost sm" id="mv-a">+ Add another item to move</button></div>
      <label>Note <span class="hint">(optional)</span><input name="n" maxlength="100" placeholder="e.g. Chill for evening service"></label>
      <div id="mv-x" aria-live="polite"></div>`,
    onOpen: (f) => {
      const up = (e) => {
        $$("#mvs .ln", f).forEach((l) => { const i = inv(l.querySelector("[name=i]").value), us = l.querySelector("[name=u]");
          if (i && l.dataset.item !== i.id) { const U = unitsOf(i); us.innerHTML = U.map(([u], j) => opt(j, pl(u, 2))).join(""); us.value = String(U.length - 1); l.dataset.item = i.id;
            const fr = l.querySelector("[name=fr]"); if (locQ(i, fr.value) <= 0) fr.value = bestLoc(i); }
          if (!i) { us.innerHTML = ""; l.dataset.item = ""; }
          l.querySelector(".av").textContent = i ? locText(i) : ""; });
        const P = plan(f), bad = P.filter((x) => x.q > 0 && (x.fr === x.to || x.a[x.fr] < -1e-9));
        $$("#mvs .ln", f).forEach((l) => l.classList.toggle("bad", bad.some((x) => x.l === l)));
        $("#mv-x").innerHTML = P.some((x) => x.q > 0) ? `<h3 style="margin:.4rem 0 .6rem">After the move</h3>` + tbl(["Item", "Moving", "Before → after"], P.filter((x) => x.q > 0).map((x) => [esc(x.i.name), `${esc(fq(x.i, x.q))}<br><span class="mv"><span class="b grey">${LOCN[x.fr]}</span><span class="arrow">→</span><span class="b info">${LOCN[x.to]}</span></span>`,
          x.fr === x.to ? '<span class="err">Choose two different places</span>' : x.a[x.fr] < -1e-9 ? `<span class="err">Only ${esc(fq(x.i, Math.max(0, x.b[x.fr])))} in the ${LOCN[x.fr].toLowerCase()}</span>`
          : `<small>${LOCN[x.fr]}: ${esc(fq(x.i, x.b[x.fr]))} → <b>${esc(fq(x.i, x.a[x.fr]))}</b><br>${LOCN[x.to]}: ${esc(fq(x.i, x.b[x.to]))} → <b>${esc(fq(x.i, x.a[x.to]))}</b></small>`])) : "";
      };
      $("#mv-a").onclick = () => { const last = $$("#mvs .ln", f).slice(-1)[0]; $("#mvs").insertAdjacentHTML("beforeend", mvLine("", last?.querySelector("[name=fr]").value, last?.querySelector("[name=to]").value)); up(); $$("#mvs .ln", f).slice(-1)[0].querySelector("select").focus(); };
      $("#mvs").onclick = (e) => { if (e.target.closest(".rm") && $$("#mvs .ln", f).length > 1) { e.target.closest(".ln").remove(); up(); } };
      $("#mvs").addEventListener("change", up); $("#mvs").addEventListener("input", up); up();
    },
    onSubmit: async (f) => {
      const P = plan(f).filter((x) => x.q > 0); if (!P.length) fail("Choose an item and enter how much you are moving.");
      P.forEach((x) => { if (x.fr === x.to) fail(`${x.i.name}: choose two different places.`); if (x.a[x.fr] < -1e-9) fail(`${x.i.name}: only ${fq(x.i, Math.max(0, x.b[x.fr]))} in the ${LOCN[x.fr].toLowerCase()}.`); });
      const bt = writeBatch(db), note = f.n.value.trim();
      P.forEach((x) => { const upd = {}; if (x.fr !== "store") upd["cold." + x.fr] = increment(-x.q); if (x.to !== "store") upd["cold." + x.to] = increment(x.q);
        upd["cold.via." + x.to] = viaRec(x.i, x.to, x.fr, x.b[x.to]);
        if (Object.keys(upd).length) bt.update(doc(db, "inventory", x.i.id), upd);
        bt.set(doc(col("moves")), { invId: x.i.id, name: x.i.name, from: x.fr, to: x.to, qty: x.q, useUnit: useUnit(x.i), text: fq(x.i, x.q), note,
          fromBefore: fq(x.i, x.b[x.fr]), fromAfter: fq(x.i, x.a[x.fr]), toBefore: fq(x.i, x.b[x.to]), toAfter: fq(x.i, x.a[x.to]), ...stamp0() }); });
      await commit(bt); toast(P.length === 1 ? `${fq(P[0].i, P[0].q)} of ${P[0].i.name} moved: ${LOCN[P[0].fr]} → ${LOCN[P[0].to]}` : `${P.length} items moved.`);
    }
  });
}

/* =====================================================================
   PURCHASES
   ===================================================================== */
// Paying suppliers and expenses: one method or two, and how much is paid now. Anything unpaid becomes "We owe" in Debts.
// How a supplier or expense was paid: buttons, one amount box per method, and an optional reference
let payBoxN = 0;
const outPayBox = (credit = true) => { const k = "pm" + (payBoxN++);
  return `<fieldset class="paybox" style="border:0;display:grid;gap:.7rem"><legend style="font-weight:600;margin-bottom:.4rem">How was it paid?</legend>
  <div class="methods">${OUTPAY.map((m, j) => `<label><input type="radio" name="${k}" data-pm value="${m[0]}"${j === 0 ? " checked" : ""}><span>${m[1]}</span></label>`).join("")}${credit ? `<label><input type="radio" name="${k}" data-pm value="none"><span>Not paid yet</span></label>` : ""}</div>
  <div class="grid2" data-amts><label data-f="a1"><span class="a1"></span> amount (₦)<input name="p1" type="number" min="0" step="1"></label><label data-f="a2"><span class="a2"></span> amount (₦)<input name="p2" type="number" min="0" step="1"></label></div>
  <label data-ref>Transfer or POS reference <span class="hint">(optional, helps when checking the bank)</span><input name="pr" maxlength="60"></label>
  <div class="note" data-split hidden></div><div class="note warn" data-owe hidden></div></fieldset>`; };
const fld = (el) => new Proxy({}, { get: (_, n) => el.querySelector(`[name="${String(n)}"]`) });
const pmOf = (f) => { const v = f.querySelector("[data-pm]:checked")?.value || "cash"; return v === "none" ? ["none", "Not paid yet", []] : OUTPAY.find((x) => x[0] === v); };
function outPayWire(f, totalFn) {
  const F = fld(f);
  let touched = false;
  const up = (e) => {
    const m = pmOf(f), none = m[0] === "none", two = m[2].length === 2, T = Math.round(totalFn()), picked = e?.target?.matches?.("[data-pm]");
    $("[data-amts]", f).hidden = none; $("[data-f=a2]", f).hidden = !two; $("[data-ref]", f).hidden = none || !m[2].some((x) => x !== "cash");
    if (!none) { $(".a1", f).textContent = PLAB[m[2][0]]; if (two) $(".a2", f).textContent = PLAB[m[2][1]]; }
    if (picked) { touched = false; F.p1.value = ""; F.p2.value = ""; }
    if (!touched && !none) { if (two) { if (!F.p1.value) F.p2.value = ""; } else F.p1.value = T || ""; }
    if (picked && !none) F.p1.focus();
    const a = Math.round(num(F.p1.value)), b = two ? Math.round(num(F.p2.value)) : 0, paid = none ? 0 : a + b, owe = T - paid;
    const sp = $("[data-split]", f); sp.hidden = !two || !paid; sp.textContent = two ? `Recorded as ${PLAB[m[2][0]]} ${money(a)} + ${PLAB[m[2][1]]} ${money(b)} = ${money(paid)}` : "";
    const w = $("[data-owe]", f); w.hidden = !(owe > 0) && !(owe < 0);
    w.textContent = owe > 0 ? `${money(owe)} not paid yet. It will be recorded under Debts → We owe.` : owe < 0 ? `You have entered ${money(-owe)} more than the total.` : "";
  };
  f.addEventListener("change", (e) => { if (e.target.matches("[data-pm]")) up(e); });
  F.p1.addEventListener("input", () => { touched = true; if (pmOf(f)[2].length === 2) F.p2.value = Math.max(0, Math.round(totalFn()) - Math.round(num(F.p1.value))) || ""; up(); });
  F.p2.addEventListener("input", () => { touched = true; up(); });
  f._payUp = up; up();
}
function outPayRead(f, total) {
  const F = fld(f), m = pmOf(f), pay = { cash: 0, pos: 0, transfer: 0 };
  if (m[2][0]) pay[m[2][0]] = Math.round(num(F.p1.value));
  if (m[2][1]) pay[m[2][1]] = Math.round(num(F.p2.value));
  const paid = pay.cash + pay.pos + pay.transfer;
  if (paid > total) fail(`You entered ${money(paid)} paid, which is more than the total of ${money(total)}.`);
  return { method: paid ? m[1] : "Credit", pay, paid, owe: total - paid, payRef: F.pr?.value.trim() || "" };
}
const payOutText = (x) => (x.pay ? ["transfer", "pos", "cash"].filter((k) => x.pay[k] > 0).map((k) => `${PLAB[k]} ${money(x.pay[k])}`).join(" + ") : esc(x.method || "")) + (x.payRef ? `<br><small>Ref ${esc(x.payRef)}</small>` : "");

/* =====================================================================
   PURCHASES
   ===================================================================== */
SHELL.purchases = () => {
  $("#p-purchases").innerHTML = `<div class="ph"><p class="mute" id="pu-s"></p><span class="sp"></span><button class="btn ghost" id="pu-rs" hidden>Restock low items</button><button class="btn" id="pu-n">+ New purchase</button></div>
    <div class="card" id="pu-pc"><h2>Paid for, not yet delivered</h2><p class="mute" style="margin:-.5rem 0 1rem">The supplier owes these goods. They are not in Inventory until they arrive. Also listed under Debts → Owed to us.</p><div class="tw" id="pu-p"></div></div>
    <div class="card"><h2>Purchase history</h2>
      <div class="chips" id="pu-r" role="group" aria-label="Period">${[["today", "Today"], ["yday", "Yesterday"], ["week", "This week"], ["7", "Last 7 days"], ["month", "This month"], ["lmonth", "Last month"], ["custom", "Choose dates…"]].map(([k, n]) => `<button type="button" data-r="${k}">${n}</button>`).join("")}</div>
      <div class="ph" style="margin-bottom:1rem"><input type="search" id="pu-q" placeholder="Search supplier or item, e.g. Mama Nkechi, rice" style="max-width:380px" aria-label="Search purchases"></div>
      <div class="kpis" id="pu-k"></div><div id="pu-bs"></div><div class="tw" id="pu-l"></div></div>`;
  $("#pu-n").onclick = () => purDlg(); $("#pu-rs").onclick = restockDlg;
  $("#pu-q").oninput = RENDER.purchases;
  $("#pu-r").onclick = (e) => { const b = e.target.closest("[data-r]"); if (!b) return; const sel = $("#r-sel"); sel.value = b.dataset.r; sel.dispatchEvent(new Event("change")); if (b.dataset.r === "custom") sel.scrollIntoView({ block: "nearest" }); RENDER.purchases(); };
  $("#pu-p").onclick = (e) => { const b = e.target.closest("[data-id]"); if (b) goodsDlg(S.debts.find((x) => x.id === b.dataset.id)); };
};
const purItems = (p) => (p.items || []).map((i) => `${r2(i.qty)} ${pl(i.unit, i.qty)} ${i.name} @ ${money(i.cost)}${i.to && i.to !== "store" ? " → " + LOCN[i.to].toLowerCase() : ""}`).join(", ");
const goodsDebts = () => S.debts.filter((d) => d.status === "open" && d.type === "in" && (d.items || []).some((i) => i.qty > 0));
RENDER.purchases = () => {
  { const n = lowList().length, b = $("#pu-rs"); b.hidden = !n; b.textContent = `Restock finished & low (${n})`; }
  const q = ($("#pu-q")?.value || "").trim().toLowerCase();
  const P = S.pur.filter((p) => !q || [p.supplier, p.phone, purItems(p)].join(" ").toLowerCase().includes(q));
  $$("#pu-r button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.r === (S.rkey || "today")));
  $("#pu-s").textContent = `${range().txt} · ${S.pur.length} purchase${S.pur.length === 1 ? "" : "s"} · ${money(sum(S.pur, (p) => p.total))}`;
  const owedOf = (p) => sum(S.debts.filter((d) => d.refId === p.id && d.type === "out" && d.status === "open"), (d) => d.balance);
  const tot = sum(P, (p) => p.total), paid = sum(P, (p) => p.paid || 0), owed = sum(P, owedOf);
  $("#pu-k").innerHTML = kpi("Purchases", P.length, range().label + (q ? ` · matching "${esc(q)}"` : "")) + kpi("Total bought", money(tot), "") + kpi("Paid at the time", money(paid), "") + kpi("Still owed to suppliers", money(owed), owed ? "See Debts → We owe" : "Nothing owed");
  const bySup = {}; P.forEach((p) => { const k = (p.supplier || "No name").trim(); bySup[k] ||= { n: 0, t: 0, phone: p.phone }; bySup[k].n++; bySup[k].t += p.total || 0; });
  const SB = Object.entries(bySup).sort((a, b) => b[1].t - a[1].t);
  $("#pu-bs").innerHTML = SB.length > 1 ? `<details style="margin-bottom:1rem"><summary style="cursor:pointer;font-weight:600">Totals by supplier (${SB.length})</summary>${tbl(["Supplier", "Phone", "#Purchases", "#Total"], SB.map(([k, v]) => [esc(k), esc(v.phone || ""), v.n, money(v.t)]))}</details>` : "";
  const G = goodsDebts(); $("#pu-pc").hidden = !G.length;
  $("#pu-p").innerHTML = G.length ? `<table><thead><tr><th>Paid on</th><th>Supplier</th><th>Still to come</th><th class="n">Value owed</th><th>Waiting</th><th></th></tr></thead><tbody>
    ${G.map((d) => { const n = Math.floor((Date.now() - d.at) / 864e5); return `<tr><td>${fShort(d.at)}</td><td><b>${esc(d.party)}</b>${d.phone ? `<br><small>${esc(d.phone)}</small>` : ""}</td><td>${esc(purItems(d))}</td><td class="n">${money(d.balance)}</td>
      <td>${n >= 2 ? `<span class="b bad">${n} days</span>` : n + " day" + (n === 1 ? "" : "s")}</td><td><button class="btn sm" data-id="${d.id}">Goods arrived</button></td></tr>`; }).join("")}</tbody></table>` : "";
  const st = (p) => { const d = S.debts.find((x) => x.refId === p.id && x.type === "in"), o = S.debts.find((x) => x.refId === p.id && x.type === "out");
    return [d ? (d.status === "open" ? `<span class="b warn">Supplier owes ${money(d.balance)}</span>` : '<span class="b ok">Delivered</span>') : '<span class="b ok">Received</span>',
      o ? (o.status === "open" ? `<span class="b bad">We owe ${money(o.balance)}</span>` : '<span class="b ok">Paid off</span>') : ""].filter(Boolean).join("<br>"); };
  $("#pu-l").innerHTML = P.length ? `<table><thead><tr><th>Time</th><th>Supplier</th><th>Items</th><th class="n">Total</th><th>Paid now</th><th>Status</th><th>Recorded by</th></tr></thead><tbody>
    ${P.map((p, j) => `<tr${p.trip && P[j - 1]?.trip === p.trip ? ' class="same"' : ""}><td>${p.trip && P[j - 1]?.trip === p.trip ? '<small class="mute">Same trip</small>' : fShort(p.at)}</td><td><b>${esc(p.supplier || "")}</b>${p.phone ? `<br><a href="tel:${esc(p.phone)}">${esc(p.phone)}</a>` : ""}</td><td>${esc(purItems(p))}${p.note ? `<br><small>${esc(p.note)}</small>` : ""}</td>
    <td class="n">${money(p.total)}</td><td>${payOutText(p) || "Nothing"}</td><td>${st(p)}</td><td>${esc(p.byName)}</td></tr>`).join("")}</tbody></table>` : empty(q ? "No purchases match your search in this period." : "No purchases recorded in this period. Choose another period above.");
};
const itemOpts = (sel = "") => '<option value="">Choose item</option><option value="__new">+ Add a new item…</option>' + S.inv.filter((i) => i.active !== false).map((i) => opt(i.id, i.name, i.id === sel)).join("");
const purLine = () => `<div class="ln ln6"><label>Item<select name="pi">${itemOpts()}</select></label>
  <label>Quantity<input name="pq" type="number" min="0" step="any"></label><label>Unit<select name="pu"></select></label>
  <label>Cost per unit (₦)<input name="pc" type="number" min="0" step="1"></label><label>Put in<select name="pt">${LOCS.map(([k, v]) => opt(k, v)).join("")}</select></label><button type="button" class="rm" aria-label="Remove line">✕</button></div>`;
const lineItems = (el) => $$(".ln", el).map((l) => { const i = inv(l.querySelector("[name=pi]").value); if (!i) return null; const q = num(l.querySelector("[name=pq]").value); if (!(q > 0)) return null;
  const [u, m] = unitsOf(i)[+l.querySelector("[name=pu]").value || 0], c = Math.round(num(l.querySelector("[name=pc]").value));
  return { id: i.id, name: i.name, qty: r2(q), unit: u, mult: m, cost: c, total: Math.round(q * c), to: l.querySelector("[name=pt]").value }; }).filter(Boolean);
// Suppliers used before, with their latest phone number
const suppliers = () => { const m = {}; [...(S.raw.pur || []), ...(S.raw.debts || [])].sort((a, b) => a.at - b.at).forEach((x) => { const n = (x.supplier || x.party || "").trim(); if (n) m[n] = x.phone || m[n] || ""; }); return m; };
// Put received goods into Inventory (and update the item's latest cost)
function stockIn(bt, items, qtys) {
  items.forEach((x, k) => {
    const i = invExact(x.id), q = r2((qtys ? qtys[k] : x.qty) * x.mult); if (!i || !(q > 0)) return;
    const upd = { qty: increment(q) }; if (x.to && x.to !== "store") upd["cold." + x.to] = increment(q);
    const to = LOCN[x.to] ? x.to : "store"; upd["cold.via." + to] = viaRec(i, to, "bought", locQ(i, to));
    if (x.cost) upd.cost = Math.round(x.cost * per(i) / x.mult);
    bt.update(doc(db, "inventory", i.id), upd);
  });
}
// A debt: type "in" = owed to us, "out" = we owe
const newDebt = (bt, d) => { const ref = doc(col("debts")); bt.set(ref, { phone: "", desc: "", items: [], refId: "", src: "manual", ...d, paid: 0, balance: d.amount, status: "open", ...stamp0() }); return ref; };
// A purchase is one market trip: one section per supplier, each with its own items, payment and delivery
const supBlock = (k, rm) => `<section class="sup" data-k="${k}"><div class="ph"><h3 class="sp">Supplier ${k + 1}</h3>${k || rm ? '<button type="button" class="btn danger sm" data-rmsup>Remove this supplier</button>' : ""}</div>
  <div class="grid2"><label>Supplier name<input name="s" maxlength="80" list="supl" placeholder="e.g. Mama Nkechi, Mile 3 market" autocomplete="off"></label><label>Supplier phone<input name="ph" type="tel" maxlength="20"></label></div>
  <div class="lines">${purLine()}</div><div><button type="button" class="btn ghost sm" data-addln>+ Add another item from this supplier</button></div>
  <div class="sum"><div class="big"><span>This supplier's total</span><span data-sub>₦0</span></div></div>
  ${outPayBox()}
  <fieldset style="border:0;display:grid;gap:.5rem"><legend style="font-weight:600;margin-bottom:.4rem">Have this supplier's goods arrived?</legend>
    <div class="methods"><label><input type="radio" name="dv${k}" value="yes" checked><span>Yes, received now</span></label><label><input type="radio" name="dv${k}" value="no"><span>Paid, waiting for delivery</span></label></div></fieldset></section>`;
// Low or finished items, with a suggested quantity (in the unit it is bought in) that brings stock back to about twice the alert level
// Everything that needs buying: finished items (including ones never bought yet) and low items. Finished first.
const lowList = () => S.inv.filter((i) => i.active !== false && (isLow(i) || (+i.qty || 0) <= 0)).sort((a, b) => (+a.qty > 0) - (+b.qty > 0) || a.name.localeCompare(b.name));
const restockQty = (i) => Math.max(1, Math.ceil((2 * lowAt(i) - Math.max(0, +i.qty || 0)) / per(i)));
// Last supplier each item was bought from (from the purchases loaded), to group the restock list
const lastSupplier = (i) => { const P = [...(S.raw.pur || [])].sort((a, b) => b.at - a.at).find((p) => (p.items || []).some((x) => (x.name || "").toLowerCase() === i.name.toLowerCase())); return P ? { name: (P.supplier || "").trim(), phone: P.phone || "" } : null; };
// Review and set every item's alert level in one place
function alertDlg() {
  if (!can("inventory")) return;
  const L = S.inv.filter((i) => i.active !== false).sort((a, b) => alertNeedsLook(b) - alertNeedsLook(a) || a.name.localeCompare(b.name)), bad = L.filter(alertTooHigh).length, none = L.filter(noAlert).length;
  modal({
    title: "Alert levels", submit: "Save alert levels", wide: true,
    body: `<p class="hint" style="margin:0">The alert (voice and red bar) comes on when an item gets down to its alert level. Set it to what is <b>almost finished</b>, not to a full bag or carton. Example: curry comes 50 sachets to a carton; alert at 10 sachets, so buying 1 carton does not trigger it.</p>
      ${bad || none ? `<div class="note warn">${bad ? `<b>${bad} item${bad > 1 ? "s are" : " is"} set to alert at a full bag/carton or more</b>, so ${bad > 1 ? "they show" : "it shows"} as low right after buying. ` : ""}${none ? `<b>${none} item${none > 1 ? "s have" : " has"} no alert</b>, so you would not be told when ${none > 1 ? "they run" : "it runs"} out. ` : ""}A suggested level is filled in (marked “Changed”). Check and save.</div>` : '<div class="note">Every item has a sensible alert level. Change any you like.</div>'}
      <div class="tw"><table><thead><tr><th>Item</th><th>In stock</th><th>Alert now</th><th>Alert when down to</th><th></th></tr></thead><tbody>
      ${L.map((i, k) => { const nv = alertNeedsLook(i) ? suggestLow(i) : lowAt(i); return `<tr data-id="${i.id}"><td><b>${esc(i.name)}</b><br><small class="mute">${per(i) > 1 ? `1 ${esc(i.unit)} = ${r2(per(i))} ${esc(pl(i.useUnit, per(i)))}` : esc(pl(i.unit, 2))}</small></td>
        <td>${esc(fq(i, Math.max(0, +i.qty || 0)))}</td><td>${lowAt(i) ? esc(fq(i, lowAt(i))) : '<span class="b info">Not set</span>'}${alertTooHigh(i) ? '<br><span class="b info">Full pack</span>' : ""}</td>
        <td><div class="row" style="flex-wrap:nowrap;gap:.4rem;align-items:center"><input name="a${k}" type="number" min="0" step="any" value="${r2(nv)}" data-old="${r2(lowAt(i))}" style="max-width:110px" aria-label="Alert level for ${esc(i.name)} in ${esc(pl(i.useUnit || i.unit, 2))}"><span>${esc(pl(i.useUnit || i.unit, 2))}</span></div><small class="mute" data-eq></small></td>
        <td><span class="b info" data-ch${Math.abs(nv - lowAt(i)) > 1e-9 ? "" : " hidden"}>Changed</span></td></tr>`; }).join("")}</tbody></table></div>
      <p class="hint">0 means no alert for that item. Vegetables and leaves are counted the way the market sells them: paints for tomatoes and pepper, nylons or bundles for leaves, heads for cabbage and lettuce, pieces for cucumbers and carrots.</p>`,
    onOpen: (f) => {
      const up = () => $$("tbody tr", f).forEach((tr) => { const i = inv(tr.dataset.id), x = tr.querySelector("input"), v = num(x.value);
        tr.querySelector("[data-ch]").hidden = Math.abs(v - +x.dataset.old) < 1e-9; tr.querySelector("[data-eq]").textContent = per(i) > 1 && v ? `= ${r2(v / per(i))} ${pl(i.unit, v / per(i))}` : ""; });
      f.addEventListener("input", up); up();
    },
    onSubmit: async (f) => {
      const ch = $$("tbody tr", f).map((tr) => { const x = tr.querySelector("input"); return { i: inv(tr.dataset.id), v: num(x.value), old: +x.dataset.old }; }).filter((c) => Math.abs(c.v - c.old) > 1e-9);
      if (!ch.length) fail("Nothing changed.");
      ch.forEach((c) => { if (c.v < 0) fail(`The alert level for ${c.i.name} cannot be below 0.`); });
      const bt = writeBatch(db);
      ch.forEach((c) => bt.update(doc(db, "inventory", c.i.id), { low: r2(c.v), reorder: r2(c.v / per(c.i)) }));
      lg(bt, "Changed alert levels", ch.map((c) => `${c.i.name}: ${fq(c.i, c.old)} → ${fq(c.i, c.v)}`).join("; "));
      await commit(bt); toast(`${ch.length} alert level${ch.length > 1 ? "s" : ""} saved.`);
    }
  });
}
function restockDlg() {
  if (!can("purchases")) return toast("You do not have permission to record purchases.", true);
  const L = lowList(); if (!L.length) return toast("Nothing is low or finished right now.");
  purDlg(L);
}
function purDlg(pre) {
  if (!needBr()) return;
  if (pre && !Array.isArray(pre)) pre = null;   // called from a button click
  const SUP = suppliers();
  modal({
    title: pre ? `Restock finished and low items (${pre.length})` : "New purchase", submit: "Save purchase", wide: true,
    body: `<datalist id="supl">${Object.keys(SUP).map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
      ${pre ? `<div class="note">All finished and low items are listed below (finished ones first)${pre.some(lastSupplier) ? ", grouped by the supplier you last bought them from" : ""}, with a suggested quantity (enough to get back to about twice the alert level). <b>Remove (✕) anything you do not want to buy now</b>, change quantities and prices, then save. Items you remove stay on the low list.</div>` : ""}
      <p class="hint">Add one section per supplier. Put everything bought from the same place in the same section. Buy in any unit an item has (bags or paints, crates or bottles); the system converts. Missing item? Choose “+ Add a new item…” in the list. <b>Put in</b> starts at each item's usual place (fresh meat and fish: Freezer); choose <b>Kitchen</b> for anything going straight to the pot.</p>
      <div id="sups">${supBlock(0)}</div><div><button type="button" class="btn ghost" id="sup-a">+ Add another supplier</button></div>
      <div class="sum"><div class="big"><span>Total for this trip</span><span id="pl-t">₦0</span></div><div class="mute" id="pl-n"></div></div>
      <label>Note <span class="hint">(optional)</span><input name="n" maxlength="120"></label>`,
    onOpen: (f) => {
      let k = 1;
      const wire = (sec) => { outPayWire(sec, () => sum(lineItems(sec), (x) => x.total)); };
      const up = (e) => {
        const t = e?.target;
        if (t?.name === "pi" && t.value === "__new") { t.value = ""; quickItem((id) => { $$("select[name=pi]", f).forEach((x) => { const v = x === t ? id : x.value; x.innerHTML = itemOpts(v); }); up({ target: t }); }); return; }
        if (t?.name === "s") { const ph = t.closest(".sup").querySelector("[name=ph]"); if (!ph.value && SUP[t.value.trim()]) ph.value = SUP[t.value.trim()]; }
        $$(".sup .ln", f).forEach((l) => { const i = inv(l.querySelector("[name=pi]").value), us = l.querySelector("[name=pu]"), c = l.querySelector("[name=pc]");
          if (i && l.dataset.item !== i.id) { us.innerHTML = unitOptsBuy(i); l.dataset.item = i.id; c.value = i.cost || ""; l.querySelector("[name=pt]").value = homeOf(i); l.dataset.u = "0"; }
          if (i && t === us && us.value === "__nu") { us.value = l.dataset.u || "0";
            return addUnitDlg(i, (unit) => { const i2 = inv(i.id), j = unitsOf(i2).findIndex(([u]) => u === unit); $$(".sup .ln", f).forEach((x) => { if (x.dataset.item === i.id) { const keep = x === l ? j : +x.querySelector("[name=pu]").value; x.querySelector("[name=pu]").innerHTML = unitOptsBuy(i2); x.querySelector("[name=pu]").value = String(keep); } });
              const [, m0] = unitsOf(i2)[0], [, m1] = unitsOf(i2)[j]; c.value = i2.cost ? Math.round(i2.cost * m1 / m0) : ""; l.dataset.u = String(j); up(); }); }
          if (i && t === us) { const [, m0] = unitsOf(i)[+l.dataset.u || 0], [, m1] = unitsOf(i)[+us.value]; if (num(c.value)) c.value = Math.round(num(c.value) * m1 / m0); l.dataset.u = us.value; }
          if (!i) { us.innerHTML = ""; l.dataset.item = ""; } });
        const secs = $$(".sup", f); secs.forEach((sec) => { sec.querySelector("[data-sub]").textContent = money(sum(lineItems(sec), (x) => x.total)); sec._payUp?.(); });
        $("#pl-t").textContent = money(sum(secs, (sec) => sum(lineItems(sec), (x) => x.total)));
        $("#pl-n").textContent = secs.length > 1 ? `${secs.length} suppliers` : "";
      };
      $("#sup-a").onclick = () => { $("#sups").insertAdjacentHTML("beforeend", supBlock(k++)); const sec = $$(".sup", f).slice(-1)[0]; wire(sec); up(); sec.querySelector("[name=s]").focus(); };
      $("#sups").onclick = (e) => {
        const sec = e.target.closest(".sup"); if (!sec) return;
        if (e.target.closest("[data-addln]")) { sec.querySelector(".lines").insertAdjacentHTML("beforeend", purLine()); up(); $$(".ln", sec).slice(-1)[0].querySelector("select").focus(); }
        else if (e.target.closest(".rm") && $$(".ln", sec).length > 1) { e.target.closest(".ln").remove(); up(); }
        else if (e.target.closest(".rm")) { const l = e.target.closest(".ln"); l.querySelector("[name=pi]").value = ""; l.querySelector("[name=pq]").value = ""; l.querySelector("[name=pc]").value = ""; const a = l.querySelector(".av"); if (a) a.remove(); up(); }
        else if (e.target.closest("[data-rmsup]")) { sec.remove(); supHeads(); up(); }
      };
      $("#sups").addEventListener("change", up); $("#sups").addEventListener("input", up);
      const supHeads = () => $$(".sup", f).forEach((x, j) => (x.querySelector("h3").textContent = `Supplier ${j + 1}` + (x.dataset.cat ? ` · ${x.dataset.cat}` : "")));
      if (pre) {   // fill one section per last supplier; items never bought (or not in the loaded period) go in a section of their own
        // known supplier → its own section; no supplier yet → one section per category (food stuff, vegetables, drinks…)
        const G = new Map(); pre.forEach((i) => { const ls = lastSupplier(i), key = ls?.name ? "s:" + ls.name : "c:" + (i.cat || "Other"); if (!G.has(key)) G.set(key, { phone: ls?.phone || "", items: [] }); G.get(key).items.push(i); });
        const groups = [...G.entries()].sort((a, b) => (a[0][0] === "c") - (b[0][0] === "c") || a[0].localeCompare(b[0])).map(([key, g]) => [key.slice(2), g, key[0] === "c"]);
        $("#sups").innerHTML = groups.map((g, j) => supBlock(j, groups.length > 1)).join(""); k = groups.length;
        groups.forEach(([name, g, byCat], j) => { const sec = $$(".sup", f)[j]; sec.dataset.auto = 1; sec.querySelector("[name=s]").value = byCat ? "" : name; sec.querySelector("[name=ph]").value = g.phone;
          if (byCat) { sec.dataset.cat = name; sec.querySelector("[name=s]").placeholder = `Who sells you ${name.toLowerCase()}?`; }
          sec.querySelector(".lines").innerHTML = g.items.map(() => purLine()).join("");
          $$(".ln", sec).forEach((l, n) => { const i = g.items[n]; l.querySelector("[name=pi]").value = i.id; l.insertAdjacentHTML("beforeend", `<small class="av mute">Left: ${esc((+i.qty || 0) <= 0 ? "none (finished)" : fq(i, i.qty))} · alert at ${esc(fq(i, lowAt(i)))}</small>`); });
          wire(sec); });
        supHeads(); up();
        $$(".sup .ln", f).forEach((l) => { const i = inv(l.querySelector("[name=pi]").value); if (i) { l.querySelector("[name=pq]").value = restockQty(i); } });
        up();
      } else wire($(".sup", f));
      up();
    },
    onSubmit: async (f) => {
      const secs = $$(".sup", f).map((sec, j) => ({ sec, j, name: sec.querySelector("[name=s]").value.trim(), ph: sec.querySelector("[name=ph]").value.trim(), items: lineItems(sec) }));
      const used = secs.filter((x) => x.items.length || (x.name && !x.sec.dataset.auto));
      if (!used.length) fail("Add a supplier and at least one item.");
      used.forEach((x) => { if (!x.name) fail(`Enter the name of supplier ${x.j + 1}.`); if (!x.items.length) fail(`Add at least one item with a quantity for ${x.name}.`); x.items.forEach((i) => { if (!(i.cost > 0)) fail(`Enter the price per ${i.unit} for ${i.name} (from ${x.name}).`); }); });
      const plan = used.map((x) => { const total = sum(x.items, (i) => i.total), pay = outPayRead(x.sec, total), got = x.sec.querySelector('input[name^="dv"]:checked').value === "yes";
        if (!got && pay.owe > 0) fail(`${x.name}: goods waiting for delivery must be fully paid first.`); return { ...x, total, pay, got }; });
      const owing = plan.filter((x) => x.pay.owe > 0 && !x.ph);
      if (owing.length && !confirm(`${owing.map((x) => `${money(x.pay.owe)} owed to ${x.name}`).join(", ")} with no phone number. Continue?`)) return false;
      const bt = writeBatch(db), trip = doc(col("purchases")).id;
      plan.forEach((x) => {
        const ref = doc(col("purchases"));
        bt.set(ref, { supplier: x.name, phone: x.ph, method: x.pay.method, pay: x.pay.pay, paid: x.pay.paid, payRef: x.pay.payRef, items: x.items, total: x.total, note: f.n.value.trim(), trip, status: x.got ? "received" : "pending", ...stamp0() });
        if (x.got) stockIn(bt, x.items);
        else newDebt(bt, { type: "in", party: x.name, phone: x.ph, amount: x.total, desc: "Goods paid for, not delivered", items: x.items, src: "purchase", refId: ref.id });
        if (x.pay.owe > 0) newDebt(bt, { type: "out", party: x.name, phone: x.ph, amount: x.pay.owe, desc: "Balance on purchase: " + x.items.map((i) => i.name).join(", "), src: "purchase", refId: ref.id });
      });
      await commit(bt);
      const owe = plan.filter((x) => x.pay.owe > 0), wait = plan.filter((x) => !x.got);
      toast(`Saved ${plan.length} supplier${plan.length > 1 ? "s" : ""}.` + (owe.length ? ` Owed: ${owe.map((x) => x.name + " " + money(x.pay.owe)).join(", ")} (in Debts).` : "") + (wait.length ? ` Waiting for delivery: ${wait.map((x) => x.name).join(", ")}.` : ""));
    }
  });
}
// Quick "add a new item" form that opens on top of another form
// Unit choices on a purchase line, plus a way to add another buying unit (e.g. carton for salt) on the spot
const unitOptsBuy = (i) => unitsOf(i).map(([u], j) => opt(j, pl(u, 2))).join("") + (can("inventory") ? '<option value="__nu">+ Add another unit (e.g. carton)…</option>' : "");
function addUnitDlg(i, done) {
  const d = $("#dlg2"), small = i.useUnit || i.unit;
  d.innerHTML = `<form novalidate><div class="mh"><h2>Another way to buy ${esc(i.name)}</h2><button type="button" class="x" data-c aria-label="Close">×</button></div><div class="mb">
    <p class="mute" style="margin:0">Now bought in: ${esc(unitsOf(i).map(([u, m]) => m === 1 ? pl(u, 2) : `${u} (${r2(m)} ${pl(small, m)})`).join(", "))}.</p>
    <label>New unit<select name="u"><option value="">Choose</option>${UNITS.filter((x) => !unitsOf(i).some(([u]) => u === x)).map((x) => opt(x, x, x === "carton")).join("")}</select></label>
    <label>How many <b>${esc(pl(small, 2))}</b> in 1 <span class="un">carton</span>?<input name="p" type="number" min="0" step="any" placeholder="e.g. 550"></label>
    ${/tablespoon|teaspoon/.test(small) ? `<p class="hint">Use the weight on the pack: 1 tablespoon of salt is about 18 g (1 kg ≈ 55 tablespoons ≈ 165 teaspoons). A 10 kg carton ≈ 550 tablespoons ≈ 1,650 teaspoons.</p>` : ""}</div>
    <div class="mf"><p class="err" role="alert"></p><button type="button" class="btn ghost" data-c>Cancel</button><button class="btn">Add unit</button></div></form>`;
  const f = d.querySelector("form"), er = f.querySelector(".err");
  f.u.onchange = () => { $(".un", f).textContent = f.u.value || "of these"; };
  $$("[data-c]", f).forEach((b) => (b.onclick = () => d.close()));
  f.onsubmit = async (e) => {
    e.preventDefault(); er.textContent = "";
    const u = f.u.value, p = r2(num(f.p.value));
    if (!u) return (er.textContent = "Choose the new unit.");
    if (!(p > 0)) return (er.textContent = `Enter how many ${pl(small, 2)} are in 1 ${u}.`);
    const alt = [...altOf(i), { unit: u, per: p }].slice(-2), bt = writeBatch(db);
    S.invAll.filter((x) => x.name.toLowerCase() === i.name.toLowerCase()).forEach((x) => bt.update(doc(db, "inventory", x.id), { alt }));
    lg(bt, "Added a buying unit", `${i.name}: 1 ${u} = ${p} ${pl(small, p)}`);
    try { await commit(bt); } catch (x) { return (er.textContent = x.message); }
    S.invAll.forEach((x) => { if (x.name.toLowerCase() === i.name.toLowerCase()) x.alt = alt; });
    d.close(); toast(`${i.name} can now be bought by the ${u}.`); done(u);
  };
  d.showModal(); f.u.focus();
}
function quickItem(done) {
  const d = $("#dlg2");
  d.innerHTML = `<form novalidate><div class="mh"><h2>Add a new item</h2><button type="button" class="x" data-c aria-label="Close">×</button></div><div class="mb">
    <label>Item name<input name="n" maxlength="60" placeholder="e.g. Groundnut oil"></label>
    <label>Category<select name="c">${INV_CATS.map((c) => opt(c)).join("")}</select></label>
    <div class="grid2"><label>Usually bought in${unitSel("u", "bag")}</label><label>Smaller unit used in the kitchen ${unitSel("uu", "", "None (same as bought)")}</label></div>
    <label data-p hidden>How many <span class="uu"></span> in 1 <span class="ub"></span>?<input name="p" type="number" min="1" step="any" value="1"></label>
    <p class="hint">You can set the alert level and other details later in Inventory → Edit.</p></div>
    <div class="mf"><p class="err" role="alert"></p><button type="button" class="btn ghost" data-c>Cancel</button><button class="btn">Add item</button></div></form>`;
  const f = d.querySelector("form"), er = f.querySelector(".err");
  const up = (e) => { if (e && (e.target.name === "u" || e.target.name === "uu")) unitOther(f, [e.target.name]);
    const u = unitVal(f, "u"), uu = unitVal(f, "uu"); $("[data-p]", f).hidden = !uu || uu === u; $(".ub", f).textContent = u || "unit"; $(".uu", f).textContent = pl(uu || "", 2); };
  f.onchange = up; f.oninput = (e) => { if (e.target.name?.endsWith("_o")) up(); };
  $$("[data-c]", f).forEach((b) => (b.onclick = () => d.close()));
  f.onsubmit = async (e) => {
    e.preventDefault(); er.textContent = "";
    const name = f.n.value.trim(), u = unitVal(f, "u"); let uu = unitVal(f, "uu"), p = num(f.p.value);
    if (!name || !u) return (er.textContent = "Enter the item name and the unit it is bought in.");
    if (S.inv.some((x) => x.name.toLowerCase() === name.toLowerCase())) return (er.textContent = "This item already exists. Choose it from the list.");
    if (!uu || uu === u) { uu = u; p = 1; } if (!(p > 0)) return (er.textContent = `Enter how many ${pl(uu, 2)} are in one ${u}.`);
    const ref = doc(col("inventory")), data = { name, cat: f.c.value, unit: u, useUnit: uu, per: p, low: suggestLow({ name, useUnit: uu, unit: u, per: p }), reorder: 0, cost: 0, qty: 0, cold: { kitchen: 0, fridge: 0, freezer: 0 }, active: true, branch: curB() || "main" }; data.reorder = r2(data.low / p);
    const bt = writeBatch(db); bt.set(ref, data); lg(bt, "Added inventory item", name);
    try { await commit(bt); } catch (x) { return (er.textContent = x.message); }
    const row = { id: ref.id, ...data, at: new Date() };
    if (!S.invAll.some((x) => x.id === ref.id)) { S.invAll.push(row); S.invAll.sort((a, b) => a.name.localeCompare(b.name)); S.inv = S.invAll.filter(inBr); }
    d.close(); toast(name + " added."); done(ref.id);
  };
  d.showModal(); up(); f.n.focus();
}
// Common Nigerian kitchen items the owner can add in one go
const SUGGEST = [
  ["Groundnut oil", "Oil", "jerrycan (25L)", "litre", 25], ["Dry pepper (ground)", "Spices & seasoning", "paint", "cup", 16], ["Scotch bonnet (ata rodo)", "Vegetables", "basket", "paint", 4],
  ["Tatashe (red bell pepper)", "Vegetables", "basket", "paint", 4], ["Garlic", "Spices & seasoning", "kg", "g", 1000], ["Ginger", "Spices & seasoning", "kg", "g", 1000],
  ["Stockfish", "Protein", "piece", "piece", 1], ["Ponmo (cow skin)", "Protein", "piece", "piece", 1], ["Dry fish", "Protein", "piece", "piece", 1],
  ["Locust beans (iru)", "Spices & seasoning", "paint", "cup", 16], ["Bitter leaf", "Vegetables", "nylon", "nylon", 1], ["Scent leaf (nchanwu)", "Vegetables", "nylon", "nylon", 1],
  ["Green peas", "Vegetables", "kg", "kg", 1], ["Carrots", "Vegetables", "basket", "piece", 60], ["Sweet corn", "Vegetables", "tin", "tin", 1], ["Eggs", "Protein", "crate", "piece", 30],
  ["Sugar", "Food stuff", "bag", "cup", 100], ["Butter / margarine", "Food stuff", "carton", "tin", 12], ["Milk (powdered)", "Food stuff", "carton", "sachet", 50],
  ["Baking powder", "Food stuff", "tin", "tin", 1], ["Yam", "Food stuff", "tuber", "tuber", 1], ["Coconut", "Food stuff", "piece", "piece", 1], ["Palm kernel (for banga)", "Food stuff", "paint", "cup", 16],
  ["Oha leaves", "Vegetables", "nylon", "nylon", 1], ["Uziza leaves", "Vegetables", "nylon", "nylon", 1],
  ["Waterleaf", "Vegetables", "nylon", "nylon", 1], ["Spinach (efo tete)", "Vegetables", "nylon", "nylon", 1], ["Utazi leaves", "Vegetables", "nylon", "nylon", 1], ["Spring onions", "Vegetables", "bundle", "bundle", 1],
  ["Green bell pepper", "Vegetables", "basket", "piece", 40], ["Cabbage", "Vegetables", "head", "head", 1], ["Lettuce", "Vegetables", "head", "head", 1], ["Cucumber", "Vegetables", "basket", "piece", 30],
  ["Irish potatoes", "Vegetables", "bag", "paint", 8], ["Pumpkin seeds (ugbo)", "Food stuff", "paint", "cup", 16],
  ["Cooking gas", "Gas & others", "cylinder (12.5kg)", "kg", 12.5], ["Charcoal", "Gas & others", "bag", "bag", 1], ["Toothpicks and serviettes", "Packaging", "carton", "pack", 24], ["Nylon bags", "Packaging", "pack", "piece", 100]
];
function suggestDlg() {
  if (!needBr()) return;
  const have = new Set(S.inv.map((i) => i.name.toLowerCase())), L = SUGGEST.filter(([n]) => !have.has(n.toLowerCase()));
  if (!L.length) return toast("All the suggested items are already in your list.");
  modal({
    title: "Add common kitchen items", submit: "Add ticked items", wide: true,
    body: `<p class="mute">These are often used in Nigerian kitchens but are not in your list${multiBr() ? " for " + esc(brName(curB())) : ""}. Tick what you use. They start at 0; record a purchase to add stock. Units can be changed later with Edit.</p>
      <div class="sugg">${L.map(([n, c, u, uu, p], j) => `<label><input type="checkbox" name="g" value="${j}"> <span><b>${esc(n)}</b><small>${esc(c)} · bought in ${esc(pl(u, 2))}${uu !== u ? ` · 1 ${esc(u)} = ${p} ${esc(pl(uu, p))}` : ""}</small></span></label>`).join("")}</div>`,
    onSubmit: async (f) => {
      const pick = $$("input[name=g]:checked", f).map((c) => L[+c.value]); if (!pick.length) fail("Tick at least one item.");
      const bt = writeBatch(db);
      pick.forEach(([name, cat, unit, useUnit, p]) => bt.set(doc(col("inventory")), { name, cat, unit, useUnit, per: p, low: suggestLow({ name, useUnit, per: p }), reorder: r2(suggestLow({ name, useUnit, per: p }) / p), cost: 0, qty: 0, cold: { kitchen: 0, fridge: 0, freezer: 0 }, active: true, branch: curB() || "main" }));
      lg(bt, "Added inventory items", pick.map((x) => x[0]).join(", ")); await commit(bt); toast(`${pick.length} item${pick.length > 1 ? "s" : ""} added.`);
    }
  });
}
// Goods owed by a supplier arrive (all or part): stock goes in and the debt goes down
function goodsDlg(d) {
  if (!d) return; const L = (d.items || []).filter((i) => i.qty > 0);
  modal({
    title: "Goods arrived from " + esc(d.party), submit: "Add to inventory", wide: true,
    body: `<p class="mute">Count what has arrived. Anything still missing stays owed by the supplier, with its value.</p>
      <div class="tw"><table><thead><tr><th>Item</th><th class="n">Still owed</th><th>Arrived now</th><th>Goes to</th></tr></thead><tbody>
      ${(d.items || []).map((x, k) => x.qty > 0 ? `<tr><td>${esc(x.name)}</td><td class="n">${r2(x.qty)} ${esc(pl(x.unit, x.qty))}</td><td><input name="r_${k}" type="number" min="0" step="any" value="${r2(x.qty)}" style="max-width:130px" aria-label="Arrived ${esc(x.name)}"></td><td>${LOCN[x.to || "store"]}</td></tr>` : "").join("")}</tbody></table></div>
      <label>Note <span class="hint">(optional)</span><input name="n" maxlength="120" placeholder="e.g. Driver says 1 bag comes tomorrow"></label><div class="note" id="rc-x"></div>`,
    onOpen: (f) => { const up = () => { const v = sum((d.items || []).map((x, k) => (x.qty > 0 ? Math.max(0, x.qty - num(f["r_" + k].value)) * x.cost : 0)), (v) => v);
      $("#rc-x").textContent = v ? `After this, the supplier will still owe goods worth ${money(v)}.` : "This settles everything the supplier owed."; $("#rc-x").className = "note" + (v ? " warn" : ""); }; f.oninput = up; up(); },
    onSubmit: async (f) => {
      const got = (d.items || []).map((x, k) => (x.qty > 0 ? Math.max(0, num(f["r_" + k].value)) : 0));
      (d.items || []).forEach((x, k) => { if (got[k] > x.qty + 1e-9) fail(`More ${x.name} arrived than was owed. Record the extra as a new purchase.`); });
      const value = Math.round(sum((d.items || []).map((x, k) => got[k] * x.cost), (v) => v)); if (!value && !got.some((g) => g > 0)) fail("Enter what arrived.");
      const left = (d.items || []).map((x, k) => ({ ...x, qty: r2(x.qty - got[k]) })), bal = Math.max(0, d.balance - value);
      const bt = writeBatch(db); stockIn(bt, d.items || [], got);
      bt.update(doc(db, "debts", d.id), { items: left, paid: increment(value), balance: bal, status: bal > 0 && left.some((i) => i.qty > 0) ? "open" : "settled" });
      bt.set(doc(col("debtpays")), { debtId: d.id, type: d.type, party: d.party, amount: value, method: "goods", note: f.n.value.trim() || (d.items || []).map((x, k) => got[k] ? `${r2(got[k])} ${pl(x.unit, got[k])} ${x.name}` : "").filter(Boolean).join(", "), ...stamp0(), branch: d.branch || "main" });
      await commit(bt); toast(bal > 0 ? `Received. Supplier still owes goods worth ${money(bal)}.` : "All goods received. Debt settled.");
    }
  });
}

/* =====================================================================
   DEBTS: owed to us (supplier goods, money) and we owe (credit purchases, unpaid expenses)
   ===================================================================== */
SHELL.debts = () => {
  S.dTab = S.dTab || "in";
  $("#p-debts").innerHTML = `<div class="kpis" id="db-k"></div>
    <div class="tabs" role="tablist"><button role="tab" data-t="in">Owed to us</button><button role="tab" data-t="out">We owe</button></div>
    <div class="ph"><select id="db-f" style="width:auto" aria-label="Show"><option value="open">Not yet settled</option><option value="settled">Settled</option><option value="">All</option></select>
      <input type="search" id="db-q" placeholder="Search name or phone" style="max-width:300px" aria-label="Search debts"><span class="sp"></span><button class="btn" id="db-a"></button></div>
    <div class="card"><div class="tw" id="db-l"></div></div>
    <div class="card"><h2>Payments and deliveries recorded</h2><p class="mute" id="db-ps" style="margin:-.5rem 0 1rem"></p><div class="tw" id="db-p"></div></div>`;
  $("#p-debts .tabs").onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) { S.dTab = b.dataset.t; RENDER.debts(); } };
  $("#db-f").onchange = RENDER.debts; $("#db-q").oninput = RENDER.debts;
  $("#db-a").onclick = () => addDebtDlg(S.dTab);
  $("#db-l").onclick = (e) => { const b = e.target.closest("button[data-id]"); if (!b) return; const d = S.debts.find((x) => x.id === b.dataset.id);
    if (b.dataset.a === "g") goodsDlg(d); else if (b.dataset.a === "p") payDebtDlg(d); else debtView(d); };
};
const debtNo = (d) => "D" + String((S.raw.debts || []).findIndex((x) => x.id === d.id) + 1).padStart(4, "0");
RENDER.debts = () => {
  const T = S.dTab, open = (t) => S.debts.filter((d) => d.type === t && d.status === "open");
  $$("#p-debts .tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.t === T)));
  $("#db-k").innerHTML = kpi("Owed to us", money(sum(open("in"), (d) => d.balance)), open("in").length + " open") + kpi("We owe", money(sum(open("out"), (d) => d.balance)), open("out").length + " open")
    + kpi("Older than 7 days", money(sum(S.debts.filter((d) => d.status === "open" && Date.now() - d.at > 7 * 864e5), (d) => d.balance)), "Follow these up");
  $("#db-a").textContent = T === "in" ? "+ Someone owes us" : "+ We owe someone";
  const f = $("#db-f").value, q = $("#db-q").value.trim().toLowerCase();
  const L = S.debts.filter((d) => d.type === T && (!f || d.status === f) && (!q || (d.party + " " + d.phone).toLowerCase().includes(q)));
  $("#db-l").innerHTML = L.length ? `<table><thead><tr><th>S/N</th><th>Date and time</th><th>${T === "in" ? "Who owes us" : "Who we owe"}</th><th>What for</th><th class="n">Amount</th><th class="n">${T === "in" ? "Received" : "Paid"}</th><th class="n">Balance</th><th>Status</th><th></th></tr></thead><tbody>
    ${L.map((d, k) => { const days = Math.floor((Date.now() - d.at) / 864e5); return `<tr><td><b>${k + 1}</b><br><small>${debtNo(d)}</small></td><td>${esc(fDT(d.at))}<br><small>By ${esc(d.byName || "")}</small></td>
      <td><b>${esc(d.party)}</b>${d.phone ? `<br><a href="tel:${esc(d.phone)}">${esc(d.phone)}</a>` : ""}</td><td>${esc(d.desc)}${(d.items || []).some((i) => i.qty > 0) ? `<br><small>Goods still to come: ${esc(purItems({ items: d.items.filter((i) => i.qty > 0) }))}</small>` : ""}</td>
      <td class="n">${money(d.amount)}</td><td class="n">${money(d.paid || 0)}</td><td class="n"><b>${money(d.balance)}</b></td>
      <td>${d.status === "settled" ? '<span class="b ok">Settled</span>' : days > 7 ? `<span class="b bad">Open · ${days} days</span>` : `<span class="b warn">Open · ${days} day${days === 1 ? "" : "s"}</span>`}</td>
      <td><div class="row">${d.status === "open" && (d.items || []).some((i) => i.qty > 0) && can("purchases") ? `<button class="btn sm" data-a="g" data-id="${d.id}">Goods arrived</button>` : ""}${d.status === "open" ? `<button class="btn ${(d.items || []).some((i) => i.qty > 0) ? "ghost " : ""}sm" data-a="p" data-id="${d.id}">${T === "in" ? "Money received" : "Pay"}</button>` : ""}<button class="btn ghost sm" data-a="v" data-id="${d.id}">History</button></div></td></tr>`; }).join("")}</tbody></table>`
    : empty(f === "open" ? (T === "in" ? "Nobody owes the restaurant anything." : "The restaurant owes nobody.") : "Nothing to show.");
  const P = S.dp.filter((p) => p.type === T);
  $("#db-ps").textContent = range().txt;
  $("#db-p").innerHTML = tbl(["Date and time", "Debt", "Who", "How", "#Amount", "Note", "Recorded by"], P.map((p) => { const d = S.debts.find((x) => x.id === p.debtId); return [esc(fDT(p.at)), d ? debtNo(d) : "", esc(p.party), p.method === "goods" ? '<span class="b info">Goods delivered</span>' : PLAB[p.method] || esc(p.method), money(p.amount), esc(p.note || ""), esc(p.byName)]; }), "Nothing recorded in this period.");
};
function addDebtDlg(type) {
  if (!needBr()) return;
  modal({
    title: type === "in" ? "Record someone who owes us" : "Record someone we owe",
    body: `<div class="grid2"><label>Name<input name="n" maxlength="80" required placeholder="${type === "in" ? "e.g. Supplier, staff member" : "e.g. Supplier, landlord"}"></label><label>Phone<input name="ph" type="tel" maxlength="20"></label></div>
      <label>What for<input name="d" maxlength="140" required placeholder="${type === "in" ? "e.g. Refund for 1 bag of rice not delivered" : "e.g. Balance on gas refill"}"></label>
      <label>Amount (₦)<input name="a" type="number" min="1" step="1" required></label>
      <p class="hint">The date and time are recorded automatically, with your name, as proof.</p>`,
    onSubmit: async (f) => {
      const a = Math.round(num(f.a.value)); if (!f.n.value.trim() || !f.d.value.trim()) fail("Enter the name and what it is for."); if (!(a > 0)) fail("Enter the amount.");
      const bt = writeBatch(db); newDebt(bt, { type, party: f.n.value.trim(), phone: f.ph.value.trim(), desc: f.d.value.trim(), amount: a });
      lg(bt, type === "in" ? "Recorded debt owed to us" : "Recorded debt we owe", `${f.n.value.trim()} · ${money(a)} · ${f.d.value.trim()}`);
      await commit(bt); toast("Recorded");
    }
  });
}
function payDebtDlg(d) {
  const inn = d.type === "in";
  modal({
    title: (inn ? "Money received from " : "Pay ") + esc(d.party), submit: inn ? "Record money received" : "Record payment",
    body: `<div class="sum"><div><span>${debtNo(d)} · ${esc(d.desc)}</span></div><div class="big"><span>Balance</span><span>${money(d.balance)}</span></div></div>
      <div class="grid2"><label>Amount (₦)<input name="a" type="number" min="1" max="${d.balance}" step="1" value="${d.balance}"></label>
      <label>How<select name="m"><option value="cash">Cash</option><option value="transfer">Transfer</option><option value="pos">POS</option></select></label></div>
      <label>Reference or note <span class="hint">(optional)</span><input name="r" maxlength="80"></label>`,
    onSubmit: async (f) => {
      const a = Math.round(num(f.a.value)); if (!(a > 0)) fail("Enter the amount."); if (a > d.balance) fail("That is more than the balance.");
      const bal = d.balance - a, bt = writeBatch(db);
      bt.update(doc(db, "debts", d.id), { paid: increment(a), balance: bal, status: bal > 0 ? "open" : "settled", ...(bal > 0 ? {} : { items: (d.items || []).map((i) => ({ ...i, qty: 0 })) }) });
      bt.set(doc(col("debtpays")), { debtId: d.id, type: d.type, party: d.party, amount: a, method: f.m.value, note: f.r.value.trim(), ...stamp0(), branch: d.branch || "main" });
      await commit(bt); toast(bal > 0 ? `Recorded. ${money(bal)} still outstanding.` : "Recorded. This debt is settled.");
    }
  });
}
async function debtView(d) {
  let P = S.dp.filter((p) => p.debtId === d.id);
  try { P = rows(await getDocs(query(col("debtpays"), where("debtId", "==", d.id)))).sort((a, b) => a.at - b.at); } catch (e) { }
  modal({
    title: `${debtNo(d)} · ${esc(d.party)}`, submit: "",
    body: `<div class="sum"><div><span>${d.type === "in" ? "Owes us" : "We owe"}</span><b>${money(d.amount)}</b></div><div><span>${d.type === "in" ? "Received" : "Paid"}</span><span>${money(d.paid || 0)}</span></div><div class="big"><span>Balance</span><span>${money(d.balance)}</span></div></div>
      <p>${esc(d.desc)}${d.phone ? ` · <a href="tel:${esc(d.phone)}">${esc(d.phone)}</a>` : ""}</p>
      <ol class="tl"><li><b>${esc(fDT(d.at))}</b><span>Debt recorded by ${esc(d.byName || "")}: ${money(d.amount)}</span></li>
      ${P.map((p) => `<li><b>${esc(fDT(p.at))}</b><span>${p.method === "goods" ? "Goods delivered" : (d.type === "in" ? "Received " : "Paid ") + "by " + (PLAB[p.method] || esc(p.method))}: ${money(p.amount)}${p.note ? " · " + esc(p.note) : ""} · recorded by ${esc(p.byName)}</span></li>`).join("")}</ol>`
  });
}

/* =====================================================================
   EXPENSES
   ===================================================================== */
SHELL.expenses = () => {
  $("#p-expenses").innerHTML = `<div class="ph"><p class="mute" id="ex-s"></p><span class="sp"></span><button class="btn" id="ex-n">+ New expense</button></div>
    <div class="cols"><div class="card"><div class="tw" id="ex-l"></div></div><div class="card"><h2>By category</h2><div id="ex-c"></div></div></div>`;
  $("#ex-n").onclick = () => needBr() && modal({
    title: "New expense",
    body: `<label>Category<select name="c">${EXP_CATS.map((c) => opt(c)).join("")}</select></label><label>What was it for?<input name="d" maxlength="100" required placeholder="e.g. Refill of 2 gas cylinders"></label>
      <label>Amount (₦)<input name="a" type="number" min="1" step="1" required></label>
      ${outPayBox()}
      <div class="grid2"><label>Paid to <span class="hint">(needed if not fully paid)</span><input name="t" maxlength="80"></label><label>Their phone <span class="hint">(optional)</span><input name="ph" type="tel" maxlength="20"></label></div>`,
    onOpen: (f) => { outPayWire(f, () => num(f.a.value)); f.a.addEventListener("input", () => f._payUp()); },
    onSubmit: async (f) => {
      const a = Math.round(num(f.a.value)); if (!f.d.value.trim()) fail("Say what the expense was for."); if (!(a > 0)) fail("Enter the amount.");
      const pay = outPayRead(f, a), bt = writeBatch(db), ref = doc(col("expenses"));
      if (pay.owe > 0 && !f.t.value.trim()) fail("Enter who it is owed to.");
      bt.set(ref, { cat: f.c.value, desc: f.d.value.trim(), amount: a, method: pay.method, pay: pay.pay, paid: pay.paid, payRef: pay.payRef, payee: f.t.value.trim(), ...stamp0() });
      if (pay.owe > 0) newDebt(bt, { type: "out", party: f.t.value.trim(), phone: f.ph.value.trim(), amount: pay.owe, desc: "Unpaid expense: " + f.d.value.trim(), src: "expense", refId: ref.id });
      await commit(bt); toast(pay.owe > 0 ? `Expense saved. ${money(pay.owe)} owed is under Debts.` : "Expense saved");
    }
  });
};
RENDER.expenses = () => {
  $("#ex-s").textContent = `${range().txt} · ${S.exp.length} expense${S.exp.length === 1 ? "" : "s"} · ${money(sum(S.exp, (x) => x.amount))}`;
  $("#ex-l").innerHTML = S.exp.length ? `<table><thead><tr><th>Time</th><th>Category</th><th>Details</th><th class="n">Amount</th><th>Paid by</th><th>Recorded by</th></tr></thead><tbody>
    ${S.exp.map((x) => `<tr><td>${fShort(x.at)}</td><td>${esc(x.cat)}</td><td>${esc(x.desc)}${x.payee ? `<br><small>To ${esc(x.payee)}</small>` : ""}</td><td class="n">${money(x.amount)}</td><td>${payOutText(x)}</td><td>${esc(x.byName)}</td></tr>`).join("")}</tbody></table>` : empty("No expenses recorded in this period.");
  $("#ex-c").innerHTML = bars(grp(S.exp, (x) => x.cat, (x) => x.amount));
};

/* =====================================================================
   FINANCIAL REPORTS
   ===================================================================== */
SHELL.reports = () => {
  $("#p-reports").innerHTML = `<div class="ph noprint"><p class="mute" id="rp-s"></p><span class="sp"></span><button class="btn ghost" id="rp-e">End-of-day report</button><button class="btn ghost" id="rp-x">Export sales (CSV)</button><button class="btn" id="rp-p">Print or save as PDF</button></div><div id="rp" style="display:grid;gap:1.5rem"></div>`;
  $("#rp-p").onclick = () => { document.body.classList.add("p-rp"); window.print(); };
  $("#rp-e").onclick = () => { const R = range();
    if (R.f !== R.to) { $("#r-sel").value = "today"; $("#r-sel").dispatchEvent(new Event("change", { bubbles: true })); toast("Showing today's end-of-day report"); }
    setTimeout(() => { $("#eod")?.scrollIntoView({ behavior: "smooth", block: "start" }); $("#eod h2")?.focus(); }, 300); };
  $("#rp").onclick = (e) => { if (e.target.closest("#eod-p")) { document.body.classList.add("p-rp", "p-eod"); window.print(); return; } const b = e.target.closest("[data-till]"); if (b) closeTill(S.tills.find((t) => t.id === b.dataset.till)); };
  $("#rp-x").onclick = () => { if (!S.built.has("orders")) { SHELL.orders(); S.built.add("orders"); } $("#o-x").click(); };
};
const tbl = (head, rowsA, msg = "Nothing recorded in this period.") => rowsA.length ? `<div class="tw"><table><thead><tr>${head.map((h) => `<th${h.startsWith("#") ? ' class="n"' : ""}>${h.replace(/^#/, "")}</th>`).join("")}</tr></thead><tbody>${rowsA.map((r) => `<tr>${r.map((c, i) => `<td${head[i].startsWith("#") ? ' class="n"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : empty(msg);
// One line of a financial statement
const fl = (label, v, cls = "") => `<tr class="${cls}"><td>${label}</td><td class="n">${v === "" ? "" : v < 0 ? "(" + money(-v) + ")" : money(v)}</td></tr>`;
RENDER.reports = () => {
  const O = sales(), V = S.orders.filter((o) => o.status === "void"), rev = sum(O, (o) => o.total), MI = moneyIn(), MO = moneyOut();
  const items = O.flatMap((o) => o.items || []);
  // Cost of each plate = ingredient cost of this period's cooking ÷ plates it gave (or the recipe cost if nothing was cooked in the period)
  const plateCost = (id) => { const P = S.prod.filter((p) => p.menuId === id), u = sum(P, (p) => p.units); if (u) return sum(P, (p) => p.cost) / u; const m = menuItem(id); return m && +m.perC ? recipeCost(m) / m.perC : 0; };
  const foodCost = sum(items.filter((i) => menuItem(i.id)?.kind === "cooked"), (i) => i.qty * plateCost(i.id));
  const drinkCost = sum(items, (i) => i.cost || 0), packCost = sum(O, (o) => o.packCost || 0), cos = foodCost + drinkCost + packCost, gp = rev - cos;
  const cookedCost = sum(S.prod, (p) => p.cost), unsold = Math.max(0, cookedCost - sum(items.filter((i) => S.prod.some((p) => p.menuId === i.id)), (i) => i.qty * plateCost(i.id)));
  const expC = grp(S.exp, (x) => x.cat, (x) => x.amount), opex = sum(S.exp, (x) => x.amount), np = gp - opex;
  const wo = S.wo.filter((w) => w.kind !== "count"), miss = S.wo.filter((w) => w.kind === "count" && w.units > 0);
  const adjLoss = sum(S.adj.filter((a) => a.diff < 0), (a) => -a.value), shortDel = sum(S.debts.filter((d) => d.status === "open" && d.type === "in"), (d) => d.balance);
  const owe = sum(S.debts.filter((d) => d.status === "open" && d.type === "out"), (d) => d.balance), TC = S.tills.filter((t) => t.status === "closed");
  const pct = (v) => (rev ? Math.round(v / rev * 1000) / 10 + "%" : "—");
  $("#rp-s").textContent = range().txt + " · " + (S.br === "all" ? "All branches" : brName(curB()));
  const cashier = {};
  O.forEach((o) => { const c = cashier[o.byName || "?"] ||= { n: 0, t: 0, cash: 0, pos: 0, transfer: 0, v: 0 }; c.n++; c.t += o.total; c.cash += o.pay?.cash || 0; c.pos += o.pay?.pos || 0; c.transfer += o.pay?.transfer || 0; });
  V.forEach((o) => { const c = cashier[o.byName || "?"] ||= { n: 0, t: 0, cash: 0, pos: 0, transfer: 0, v: 0 }; c.v++; });
  const recon = S.menu.filter((m) => m.kind === "cooked").map((m) => {
    const ck = sum(S.prod.filter((p) => p.menuId === m.id), (p) => p.units), mv = sum(S.trf.filter((t) => t.menuId === m.id), (t) => t.units);
    const sd = sum(items.filter((i) => i.id === m.id), (i) => i.qty), w = sum(wo.filter((x) => x.menuId === m.id), (x) => x.units), ms = sum(S.wo.filter((x) => x.kind === "count" && x.menuId === m.id), (x) => x.units);
    return { m, ck, mv, sd, w, ms };
  }).filter((r) => r.ck || r.mv || r.sd || r.w || r.ms || r.m.posQty || r.m.kitchenQty);
  $("#rp").innerHTML = `${eodCard({ O, V, rev, recon, TC })}${brCompare()}
  <div class="kpis">${kpi("Revenue", money(rev), O.length + " sales")}${kpi("Gross profit", money(gp), "Margin " + pct(gp))}${kpi("Net profit", money(np), "Margin " + pct(np))}${kpi("Cash expected in till", money(MI.cash - MO.cash), "Cash in − cash paid out")}</div>
  <div class="cols">
    <div class="card"><h2>Income statement</h2><p class="mute" style="margin:-.5rem 0 1rem">${esc(range().txt)}</p>
      <table class="fin"><tbody>
        ${fl("<b>Revenue</b> (sales, cancelled sales left out)", rev, "tot")}
        ${fl("Cost of food sold (cost per plate × plates sold)", -foodCost)}${fl("Drinks and packaged items sold, at cost", -drinkCost)}${packCost ? fl("Takeaway packs used, at cost", -packCost) : ""}
        ${fl("<b>Gross profit</b> · " + pct(gp), gp, "tot")}
        ${expC.map(([k, v]) => fl(esc(k), -v)).join("") || fl('<span class="mute">No expenses</span>', "")}
        ${fl("Total operating expenses", -opex, "sub")}
        ${fl("<b>Net profit</b> · " + pct(np), np, "tot grand")}
      </tbody></table>
      <p class="hint" style="margin-top:.8rem">Cost per plate comes from the cooking records: ingredients used ÷ plates the cooler gave. Purchases are stock, not expenses; they become cost when the food or drink is sold. Food cooked in this period but not yet sold (cost ${money(unsold)}) is still stock, so it is not in the cost above; if it is thrown away, it shows under losses.</p></div>
    <div class="card"><h2>Cash summary</h2><p class="mute" style="margin:-.5rem 0 1rem">Money that came in and went out, by method</p>
      ${tbl(["", "#In (sales + debts collected)", "#Out (purchases, expenses, debts paid)", "#Net"], [["Cash", MI.cash, MO.cash], ["POS", MI.pos, MO.pos], ["Transfer", MI.transfer, MO.transfer]].map(([k, a, b]) => [k, money(a), money(b), `<b>${money(a - b)}</b>`]).concat([["<b>Total</b>", `<b>${money(MI.cash + MI.pos + MI.transfer)}</b>`, `<b>${money(MO.cash + MO.pos + MO.transfer)}</b>`, `<b>${money(MI.cash + MI.pos + MI.transfer - MO.cash - MO.pos - MO.transfer)}</b>`]]))}
      <p class="hint" style="margin-top:.8rem">Count the cash in the till at closing. It should match "Cash expected in till" above, plus any opening float.</p>
      <h2 style="margin:1.5rem 0 1rem">Losses to watch</h2>
      <table class="fin"><tbody>
        ${fl("Food written off (selling price)", sum(wo, (w) => w.value))}${fl("Food missing at counter counts (selling price)", sum(miss, (w) => w.value))}
        ${fl("Stock missing at inventory counts (cost)", adjLoss)}${fl("Owed to us now (all open debts)", shortDel)}${fl("We owe now (all open debts)", owe)}${fl(`Cancelled sales (${V.length})`, sum(V, (o) => o.total))}
        ${fl(`Till differences (${TC.filter((t) => t.variance).length} of ${TC.length} closings)`, sum(TC, (t) => t.variance || 0))}
      </tbody></table></div>
  </div>
  <div class="card"><h2>Till closings</h2><p class="mute" style="margin:-.5rem 0 1rem">Each cashier opens a till with starting cash and closes it by counting. Differences are shortages (−) or extra (+).</p>
    ${tbl(["Opened", "Closed", "Cashier", "#Sales", "#Expected", "#Counted", "#Difference", "Note"], S.tills.map((t) => [fShort(t.at), t.status === "open" ? `<span class="b warn">Still open</span> <button class="btn ghost sm noprint" data-till="${t.id}">Close it</button>` : fShort(toD(t.closedAt)), esc(t.byName) + (multiBr() ? `<br><small>${esc(brName(t.branch))}</small>` : ""), t.status === "open" ? "" : money(t.total || 0),
      t.expected ? money(t.expected.cash + t.expected.pos + t.expected.transfer) : "", t.counted ? money(t.counted.cash + t.counted.pos + t.counted.transfer) : "", t.status === "open" ? "" : `<span class="b ${t.variance < 0 ? "bad" : t.variance > 0 ? "info" : "ok"}">${t.variance ? money(t.variance) : "Balanced"}</span>`, esc(t.note || "")]), "No tills opened in this period.")}</div>
  <div class="card"><h2>Food check: kitchen to counter to sales</h2><p class="mute" style="margin:-.5rem 0 1rem">For each cooked food: what was cooked, moved, sold and written off. "Missing" comes from counter counts.</p>
    ${tbl(["Food", "#Cooked", "#Moved to counter", "#Sold", "#Written off", "#Missing at count", "#Now in kitchen", "#Now at counter"], recon.map((r) => [esc(r.m.name), r2(r.ck), r2(r.mv), r2(r.sd), r2(r.w), r.ms > 0 ? `<span class="b bad">${r2(r.ms)}</span>` : r2(r.ms), r2(r.m.kitchenQty || 0), r2(r.m.posQty || 0)]))}</div>
  <div class="card"><h2>Eat in, takeaway and delivery</h2><p class="mute" style="margin:-.5rem 0 1rem">How customers took their orders. Pack charges and delivery fees are part of revenue.</p>
    ${tbl(["Order type", "#Orders", "#Food and drinks", "#Pack charges", "#Delivery fees", "#Total", "#Average order", "#Share"], OTYPES.map(([k, n]) => { const L = O.filter((o) => (o.type || "eatin") === k), t = sum(L, (o) => o.total);
      return [n, L.length, money(sum(L, (o) => o.food ?? o.total)), money(sum(L, (o) => o.packFee || 0)), money(sum(L, (o) => o.delivFee || 0)), `<b>${money(t)}</b>`, L.length ? money(t / L.length) : "—", pct(t)]; }).filter((r) => r[1]))}
    ${O.some((o) => o.delivBy) ? `<h3 style="margin:1.2rem 0 .6rem">Deliveries by</h3>${bars(grp(O.filter((o) => o.delivBy), (o) => o.delivBy, (o) => o.total))}` : ""}
    ${(() => { const D = O.filter((o) => o.served && o.servedAt); if (!D.length) return ""; const w = D.map((o) => mins(o.at, toD(o.servedAt))); return `<p class="hint" style="margin-top:1rem">Waiting time from payment to collection: average <b>${Math.round(sum(w, (x) => x) / w.length)} min</b>, longest ${Math.max(...w)} min (${D.length} orders).</p>`; })()}</div>
  <div class="card"><h2>Sales by staff</h2>${tbl(["Staff", "#Sales", "#Total", "#Cash", "#POS", "#Transfer", "#Cancelled"], Object.entries(cashier).sort((a, b) => b[1].t - a[1].t).map(([k, c]) => [esc(k), c.n, money(c.t), money(c.cash), money(c.pos), money(c.transfer), c.v ? `<span class="b warn">${c.v}</span>` : 0]))}</div>
  <div class="cols"><div class="card"><h2>Best sellers (money)</h2>${bars(grp(items, (i) => i.name, (i) => i.qty * i.price))}</div><div class="card"><h2>Best sellers (quantity)</h2>${bars(grp(items, (i) => i.name, (i) => i.qty), (v) => v + " sold")}</div></div>
  <div class="cols"><div class="card"><h2>Sales by day</h2>${bars(grp(O, (o) => ymd(o.at), (o) => o.total).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => [fDate(atYmd(k)), v]), money, 62)}</div>
    <div class="card"><h2>Sales by payment method</h2>${bars(grp(O, (o) => o.method || "Other", (o) => o.total))}<h2 style="margin:1.5rem 0 1rem">Purchases by supplier</h2>${bars(grp(S.pur, (p) => p.supplier || "Unknown", (p) => p.total))}</div></div>
  <div class="card"><h2>Cancelled sales</h2>${tbl(["Time", "Receipt", "#Amount", "Sold by", "Cancelled by", "Reason"], V.map((o) => [fShort(o.at), esc(o.no), money(o.total), esc(o.byName), esc(o.voidByName || ""), esc(o.voidReason || "")]), "No cancelled sales.")}</div>
  <div class="card"><h2>Food written off or missing</h2>${tbl(["Time", "Food", "#Quantity", "#Value", "Reason", "By"], S.wo.filter((w) => w.units > 0).map((w) => [fShort(w.at), esc(w.name), r2(w.units), money(w.value), esc(w.reason), esc(w.byName)]), "None.")}</div>
  <div class="card"><h2>Inventory count changes</h2>${tbl(["Time", "Item", "Before", "After", "#Value", "Reason", "By"], S.adj.map((a) => { const i = inv(a.invId) || { unit: a.useUnit, per: 1 }; return [fShort(a.at), esc(a.name), esc(fq(i, a.before)), esc(fq(i, a.after)), `<span class="b ${a.diff < 0 ? "bad" : "info"}">${money(a.value)}</span>`, esc(a.reason), esc(a.byName)]; }), "No count changes.")}</div>`;
};

// End-of-day summary: one page to close the day, shown when the date range is a single day
function eodCard({ O, V, rev, recon, TC }) {
  const R = range(); if (R.f !== R.to) return "";
  const P = { cash: 0, pos: 0, transfer: 0 }; O.forEach((o) => ["cash", "pos", "transfer"].forEach((k) => (P[k] += +o.pay?.[k] || 0)));
  const MO = moneyOut(), open = S.tills.filter((t) => t.status === "open"), wait = O.filter((o) => o.served === false);
  const today = R.f === ymd(new Date()), left = cooked().filter((m) => (m.posQty || 0) > 0 || (m.kitchenQty || 0) > 0);
  const chk = [open.length ? `<span class="b warn">${open.length} till${open.length > 1 ? "s" : ""} still open: ${esc(open.map((t) => t.byName).join(", "))}</span>` : `<span class="b ok">All tills closed</span>`,
    wait.length ? `<span class="b warn">${wait.length} paid order${wait.length > 1 ? "s" : ""} not marked collected: ${esc(wait.slice(0, 8).map((o) => "No. " + o.ticket).join(", "))}${wait.length > 8 ? ` and ${wait.length - 8} more` : ""}</span>` : "",
    TC.some((t) => t.variance) ? `<span class="b bad">Till difference ${money(sum(TC, (t) => t.variance || 0))}</span>` : TC.length ? '<span class="b ok">Tills balanced</span>' : ""].filter(Boolean).join(" ");
  return `<div class="card" id="eod"><div class="ph"><h2 class="sp" tabindex="-1">End-of-day report · ${esc(fDate(R.from))}</h2><button class="btn sm noprint" id="eod-p" type="button">Print this page</button></div>
    <p class="mute" style="margin:.2rem 0 1rem">${esc(S.set?.name || "Savoria")} · ${esc(S.br === "all" ? "All branches" : brName(curB()))} · printed ${esc(fDT(new Date()))} by ${esc(byName())}</p>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem">${chk}</div>
    <div class="cols"><div>
      ${tbl(["Sales", "#Orders", "#Amount"], OTYPES.map(([k, n]) => { const L = O.filter((o) => (o.type || "eatin") === k); return [n, L.length, money(sum(L, (o) => o.total))]; }).concat([["<b>Total sales</b>", `<b>${O.length}</b>`, `<b>${money(rev)}</b>`], ["Cancelled", V.length, money(sum(V, (o) => o.total))]]))}
      <div style="margin-top:1rem">${tbl(["Money", "#From sales", "#Paid out", "#Net"], [["Cash", P.cash, MO.cash], ["POS", P.pos, MO.pos], ["Transfer", P.transfer, MO.transfer]].map(([k, a, b]) => [k, money(a), money(b), `<b>${money(a - b)}</b>`]))}</div>
      <p class="hint" style="margin-top:.6rem">Paid out = purchases, expenses and debts paid today. Cash in the drawers should be the net cash plus the starting cash of each till.</p></div>
    <div>${tbl(["Food", "#Cooked", "#Sold", "#Lost / missing", `#${today ? "Left now" : "At counter now"}`], recon.map((r) => [esc(r.m.name), r2(r.ck), r2(r.sd), r.w + r.ms > 0 ? `<span class="b warn">${r2(r.w + r.ms)}</span>` : 0, r2((r.m.posQty || 0) + (r.m.kitchenQty || 0))]), "No food cooked or sold.")}
      ${today && left.length ? `<p class="hint" style="margin-top:.6rem">Count the food left at the counter before closing (Kitchen → Count food at counter) so tomorrow starts from the real figure.</p>` : ""}</div></div>
    <div class="sigs"><span>Closed by: ______________________</span><span>Checked by (manager): ______________________</span></div></div>`;
}

/* =====================================================================
   CAMERA with optional AI object counting (runs on this device; nothing is uploaded)
   ===================================================================== */
const CAM = { stream: null, face: "environment", model: null, ai: false, timer: 0, last: [] };
const AIL = { bottle: "Bottles", cup: "Cups", "wine glass": "Glasses", bowl: "Bowls and plates", person: "People", chair: "Chairs", "dining table": "Tables", banana: "Bananas", orange: "Oranges", apple: "Apples", carrot: "Carrots", "cell phone": "Phones", knife: "Knives", spoon: "Spoons", fork: "Forks", "hot dog": "Sausages", sandwich: "Sandwiches", cake: "Cakes", donut: "Doughnuts", pizza: "Pizza" };
const loadScript = (src) => new Promise((res, rej) => { const e = document.createElement("script"); e.src = src; e.onload = res; e.onerror = () => rej(new Error("Could not load the AI. Check the internet connection.")); document.head.append(e); });
SHELL.camera = () => {
  $("#p-camera").innerHTML = `<div class="card"><div class="ph"><button class="btn" id="cm-on">Turn camera on</button><button class="btn ghost" id="cm-sw" hidden>Switch front/back</button>
      <label class="tog"><input type="checkbox" id="cm-ai"> <span>Smart counting (AI)</span></label>
      <select id="cm-k" style="width:auto" aria-label="What to count" hidden><option value="">Count everything it sees</option>${Object.entries(AIL).map(([k, v]) => opt(k, v)).join("")}</select>
      <span class="sp"></span><button class="btn ghost" id="cm-p" hidden>Take photo</button><button class="btn ghost" id="cm-u" hidden>Use count for stock</button></div>
    <div class="stage" id="cm-st"><video id="cm-v" playsinline muted></video><canvas id="cm-c"></canvas><p id="cm-e">The camera is off. Press “Turn camera on”.</p></div>
    <div class="counts" id="cm-r" aria-live="polite"></div>
    <p class="hint">The camera uses this phone or computer only, while this page is open. Smart counting recognises everyday objects such as bottles, cups, bowls, plates and people. It cannot tell jollof from fried rice, and items hidden behind others are missed, so always check by eye. Photos are kept on this device; nothing is uploaded.</p></div>
    <div class="card"><h2>Photos taken now</h2><p class="mute" style="margin:-.5rem 0 1rem">Each photo is stamped with the date, time (WAT), your name and the AI count. Press a photo to save it.</p><div class="gal" id="cm-g">${empty("No photos yet.")}</div></div>`;
  $("#cm-on").onclick = () => (CAM.stream ? camStop() : camStart());
  $("#cm-sw").onclick = () => { CAM.face = CAM.face === "environment" ? "user" : "environment"; camStop(true); camStart(); };
  $("#cm-ai").onchange = async (e) => {
    CAM.ai = e.target.checked; $("#cm-k").hidden = !CAM.ai; $("#cm-u").hidden = !CAM.ai || !CAM.stream;
    if (!CAM.ai) { clearTimeout(CAM.timer); $("#cm-r").innerHTML = ""; camDraw([]); return; }
    try { if (!CAM.model) { $("#cm-r").innerHTML = '<p class="mute">Loading the AI (about 5 MB, first time only)…</p>';
      await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js"); await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js");
      CAM.model = await window.cocoSsd.load({ base: "lite_mobilenet_v2" }); }
      camDetect();
    } catch (x) { CAM.ai = false; e.target.checked = false; $("#cm-k").hidden = true; $("#cm-r").innerHTML = `<p class="err">${esc(x.message || "The AI could not start.")}</p>`; }
  };
  $("#cm-k").onchange = () => camDraw(CAM.last);
  $("#cm-p").onclick = camPhoto;
  $("#cm-u").onclick = camUse;
};
RENDER.camera = () => {};
async function camStart() {
  if (!navigator.mediaDevices?.getUserMedia) return toast("This browser cannot use the camera. Use Chrome on a phone or computer.", true);
  try {
    CAM.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: CAM.face, width: { ideal: 1280 } }, audio: false });
    const v = $("#cm-v"); v.srcObject = CAM.stream; await v.play();
    $("#cm-on").textContent = "Turn camera off"; $("#cm-e").hidden = true; ["#cm-sw", "#cm-p"].forEach((x) => ($(x).hidden = false)); $("#cm-u").hidden = !CAM.ai;
    $("#cm-st").classList.add("on"); if (CAM.ai) camDetect();
  } catch (e) { toast(e.name === "NotAllowedError" ? "Camera permission was refused. Allow the camera for this site in the browser settings." : "Could not start the camera.", true); }
}
function camStop(keepAi) {
  clearTimeout(CAM.timer); if (!CAM.stream) return;
  CAM.stream.getTracks().forEach((t) => t.stop()); CAM.stream = null;
  if (!$("#cm-v")) return;
  $("#cm-v").srcObject = null; $("#cm-on").textContent = "Turn camera on"; $("#cm-e").hidden = false; ["#cm-sw", "#cm-p", "#cm-u"].forEach((x) => ($(x).hidden = true));
  $("#cm-st").classList.remove("on"); camDraw([]); if (!keepAi) $("#cm-r").innerHTML = "";
}
async function camDetect() {
  clearTimeout(CAM.timer); if (!CAM.ai || !CAM.stream || !CAM.model) return;
  try { CAM.last = await CAM.model.detect($("#cm-v"), 60, 0.45); camDraw(CAM.last); } catch (e) { }
  CAM.timer = setTimeout(camDetect, 500);
}
const camPick = (P) => { const k = $("#cm-k")?.value; return k ? P.filter((p) => p.class === k) : P; };
function camCounts(P) { const m = {}; camPick(P).forEach((p) => (m[p.class] = (m[p.class] || 0) + 1)); return Object.entries(m).sort((a, b) => b[1] - a[1]); }
function camDraw(P) {
  const v = $("#cm-v"), c = $("#cm-c"); if (!c) return; c.width = v.videoWidth || 0; c.height = v.videoHeight || 0;
  const x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height); if (!CAM.ai) return;
  x.lineWidth = Math.max(2, c.width / 300); x.font = `600 ${Math.max(14, c.width / 45)}px Inter, Arial`;
  camPick(P).forEach((p) => { const [a, b, w, h] = p.bbox; x.strokeStyle = "#FACC15"; x.strokeRect(a, b, w, h); const t = `${AIL[p.class] || p.class} ${Math.round(p.score * 100)}%`;
    x.fillStyle = "rgba(11,31,63,.85)"; x.fillRect(a, b - parseInt(x.font) - 6, x.measureText(t).width + 10, parseInt(x.font) + 6); x.fillStyle = "#fff"; x.fillText(t, a + 5, b - 6); });
  const C = camCounts(P);
  $("#cm-r").innerHTML = C.length ? C.map(([k, n]) => `<div class="cnt"><b>${n}</b><span>${esc(AIL[k] || k)}</span></div>`).join("") : '<p class="mute">Nothing recognised yet. Hold the camera steady with the items in good light.</p>';
}
function camPhoto() {
  const v = $("#cm-v"); if (!v.videoWidth) return;
  const c = document.createElement("canvas"), W = v.videoWidth, H = v.videoHeight, bar = Math.round(H * 0.09); c.width = W; c.height = H + bar;
  const x = c.getContext("2d"); x.drawImage(v, 0, 0, W, H); if (CAM.ai) x.drawImage($("#cm-c"), 0, 0);
  const C = CAM.ai ? camCounts(CAM.last).map(([k, n]) => `${n} ${AIL[k] || k}`).join(", ") : "";
  const now = new Date(), line = `${S.set?.name || "Savoria"} · ${fDT(now)} · ${byName()}${C ? " · AI count: " + C : ""}`;
  x.fillStyle = "#0B1F3F"; x.fillRect(0, H, W, bar); x.fillStyle = "#fff"; x.font = `600 ${Math.round(bar * 0.38)}px Inter, Arial`; x.fillText(line, bar * 0.4, H + bar * 0.63, W - bar * 0.8);
  c.toBlob((b) => {
    const u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = `${(S.set?.name || "savoria").replace(/\W+/g, "-")}_${ymd(now)}_${hhmm(now)}.jpg`; a.className = "ph-i";
    a.innerHTML = `<img src="${u}" alt="Photo ${esc(fDT(now))}"><small>${esc(fTime(now))}${C ? " · " + esc(C) : ""}</small>`;
    const g = $("#cm-g"); if (g.querySelector(".empty")) g.innerHTML = ""; g.prepend(a);
  }, "image/jpeg", 0.88);
  const bt = writeBatch(db); lg(bt, "Camera photo", C ? "AI count: " + C : "Photo taken"); commit(bt).catch(() => { });
  toast("Photo taken. Press it to save.");
}
function camUse() {
  const C = camCounts(CAM.last); if (!C.length) return toast("The AI has not counted anything yet.", true);
  if (!can("inventory")) return toast("Only staff with the Inventory permission can change stock counts.", true);
  modal({
    title: "Use the camera count for stock", submit: "Continue to count",
    body: `<label>Count<select name="c">${C.map(([k, n]) => opt(n, `${n} ${AIL[k] || k}`)).join("")}</select></label>
      <label>Stock item<select name="i">${S.inv.filter((i) => i.active !== false).map((i) => opt(i.id, i.name)).join("")}</select></label>
      <div class="grid2"><label>Each one is a<select name="u"></select></label><label>Place<select name="l">${LOCS.map(([k, v]) => opt(k, v, k === "fridge")).join("")}</select></label></div>
      <p class="hint">Next you can check and change the number before it is saved.</p>`,
    onOpen: (f) => { const up = () => { const i = inv(f.i.value); f.u.innerHTML = unitsOf(i).map(([u], j) => opt(j, u)).join(""); f.u.value = String(unitsOf(i).length - 1); }; f.i.onchange = up; up(); },
    onSubmit: async (f) => { const i = inv(f.i.value), m = unitsOf(i)[+f.u.value][1]; setTimeout(() => adjDlg(i, { loc: f.l.value, q: r2(num(f.c.value) * m) }), 50); }
  });
}

/* =====================================================================
   ADMIN SETTINGS: staff and permissions, menu and prices, restaurant, activity
   ===================================================================== */
SHELL.admin = () => {
  const tabs = [OWNER && ["staff", "Staff and roles"], OWNER && ["br", "Branches"], (OWNER || can("prices")) && ["menu", "Menu and prices"], OWNER && ["rest", "Restaurant and security"], OWNER && ["log", "Activity log"]].filter(Boolean);
  S.adminTab = tabs[0][0];
  $("#p-admin").innerHTML = `<div class="tabs" role="tablist">${tabs.map((t) => `<button role="tab" data-t="${t[0]}" aria-selected="${t[0] === S.adminTab}">${t[1]}</button>`).join("")}</div><div id="ad"></div>`;
  $("#p-admin .tabs").onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; S.adminTab = b.dataset.t; S.staffDirty = false; $$("#p-admin .tabs button").forEach((x) => x.setAttribute("aria-selected", String(x === b))); adminBuild(); };
  adminBuild();
};
function adminBuild() {
  const t = S.adminTab, ad = $("#ad");
  if (t === "staff") {
    ad.innerHTML = `<div class="card" style="margin-top:1.25rem"><h2>Roles and what they can do</h2>
      <p class="mute" style="margin:-.5rem 0 1rem">Each row is a job. Tick the boxes for what that job can see and do. Everyone with that job gets the same boxes, so you set it once. Point at a column name, or open the list below, to see what it means.</p>
      <div class="mxw" id="mx"></div>
      <div class="row" style="margin-top:1rem"><button class="btn" id="mx-s" disabled>Save role changes</button><button class="btn ghost" id="mx-a">+ Add a job title</button><span class="mute" id="mx-m"></span></div>
      <details class="legend"><summary>What each permission means</summary><dl>${PERMS.map((p) => `<dt>${p[1]}</dt><dd>${p[2]}</dd>`).join("")}</dl></details></div>
      <div class="card" style="margin-top:1.5rem"><h2>Staff</h2><p class="mute" style="margin:-.5rem 0 1rem">New staff press <b>Request access</b> on the sign-in screen and appear here. Give them a job title and a branch, then approve.<br><b>Suspend</b> stops access for now (for example during a query or leave). <b>Remove</b> is for someone who has left the job. Either way their login stops working at once and they are signed out.</p><div id="st"></div></div>`;
    $("#mx").addEventListener("change", () => { S.staffDirty = true; $("#mx-s").disabled = false; $("#mx-m").textContent = "Unsaved changes"; });
    $("#mx-s").onclick = saveRoles;
    $("#mx-a").onclick = () => modal({ title: "Add a job title", submit: "Add",
      body: `<label>Job title<input name="n" maxlength="30" placeholder="e.g. Bartender, Head chef"></label><p class="hint">It starts with no boxes ticked. Tick its boxes in the table, then save.</p>`,
      onSubmit: async (f) => { const n = f.n.value.trim(); if (!n) fail("Enter the job title."); const k = n.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 24);
        if (roleOf(k)) fail("That job title already exists."); const bt = writeBatch(db); bt.update(doc(db, "settings", "main"), { ["roles." + k]: { name: n, perms: [] } }); lg(bt, "Added job title", n); await commit(bt); S.staffDirty = false; toast("Added. Tick its boxes in the table."); } });
    $("#st").addEventListener("change", (e) => { const r = e.target.closest("tr[data-id]"); if (!r) return; const d = ((S.roleDraft ||= {})[r.dataset.id] ||= {}); d[e.target.name] = e.target.value; r.querySelector("[data-a=save]")?.removeAttribute("hidden"); });
    $("#st").addEventListener("click", staffAct);
  } else if (t === "br") {
    ad.innerHTML = `<div class="card" style="margin-top:1.25rem"><div class="ph"><h2 class="sp">Branches</h2><button class="btn" id="br-a">+ Add a branch</button></div>
      <p class="mute" style="margin:.4rem 0 1rem">Each branch has its own stock, kitchen and counter food, tills, sales, purchases, expenses and debts. The menu and prices are shared. Use the branch switch at the top of the page to see one branch or all branches together.</p><div class="tw" id="br-l"></div></div>`;
    $("#br-a").onclick = () => brDlg();
    $("#br-l").onclick = (e) => { const b = e.target.closest("[data-id]"); if (b) brDlg(brList().find((x) => x.id === b.dataset.id)); };
  } else if (t === "menu") {
    ad.innerHTML = `<div class="ph" style="margin:1.25rem 0"><input type="search" id="mn-q" placeholder="Search menu" style="max-width:340px" aria-label="Search menu"><span class="sp"></span><button class="btn" id="mn-a">+ Add food or drink</button></div><div class="card"><div class="tw" id="mn-l"></div></div>
      <div class="card" style="margin-top:1.5rem"><h2>Price changes</h2><div class="tw" id="mn-h"></div></div>`;
    $("#mn-a").onclick = () => menuDlg(); $("#mn-q").oninput = RENDER.admin;
    $("#mn-a").insertAdjacentHTML("beforebegin", '<button class="btn ghost" id="mn-p">Festive or special prices</button>');
    $("#mn-p").onclick = promoDlg;
    $("#mn-l").onclick = (e) => { const b = e.target.closest("[data-id]"); if (b) menuDlg(menuItem(b.dataset.id)); };
  } else if (t === "rest") {
    const P = S.set || {};
    ad.innerHTML = `<form class="card" id="rs" style="max-width:640px;display:grid;gap:1rem;margin-top:1.25rem" novalidate>
      <label>Restaurant name (shown on receipts and the stamp)<input name="n" maxlength="40" value="${esc(P.name || "Savoria")}"></label>
      <label>Address<input name="a" maxlength="100" value="${esc(P.address || "")}"></label><label>Phone<input name="p" maxlength="30" value="${esc(P.phone || "")}"></label>
      <label>Message at the bottom of receipts<input name="f" maxlength="120" value="${esc(P.footer || "")}"></label>
      <label style="display:flex;gap:.6rem;font-weight:400;align-items:flex-start"><input type="checkbox" name="b"${P.blockSales !== false ? " checked" : ""}> <span><b>Only allow selling what is at the counter.</b> Cooked food must be moved from the kitchen before it can be sold, and drinks must be in Inventory. Strongly recommended to stop theft.</span></label>
      <fieldset style="border:0;display:grid;gap:.8rem;padding:0"><legend style="font-weight:600;margin-bottom:.3rem">Eat in, takeaway and delivery</legend>
        <p class="hint" style="margin:0">Customers pay first at the counter. Each order gets a number (starting from 1 every morning) and the cashier picks Eat in, Takeaway or Delivery.</p>
        <div class="grid2"><label>Takeaway pack charge (₦ per pack)<input name="pp" type="number" min="0" step="50" value="${esc(P.packPrice ?? "")}" placeholder="0 = free"></label>
        <label>Pack stock item <span class="hint">(packs used come out of it)</span><select name="pi"><option value="">${esc(packItem()?.name ? "Automatic: " + packItem().name : "None")}</option>${S.inv.filter((i) => i.cat === "Packaging" && i.active !== false).map((i) => opt(i.id, i.name, i.id === P.packInv)).join("")}</select></label></div>
        <label>Delivery fee for your own rider (₦)<input name="df" type="number" min="0" step="50" value="${esc(P.delivFee ?? "")}" placeholder="e.g. 1000"></label>
        <label style="display:flex;gap:.6rem;font-weight:400;align-items:flex-start"><input type="checkbox" name="ho"${P.handover !== false ? " checked" : ""}> <span><b>Use the Waiting orders screen.</b> Paid orders wait there until staff press Ready (the number is called out) and Collected. Untick if food is always handed over at the till.</span></label></fieldset>
      <fieldset style="border:0;display:grid;gap:.6rem"><legend style="font-weight:600;margin-bottom:.3rem">Signature on the receipt stamp</legend>
        <div class="sigbox"><img id="sg-i" alt="Current signature" src="${esc(P.signature || SIG)}"></div>
        <label>Upload a new signature <span class="hint">(photo of a signature in dark ink on white paper)</span><input type="file" id="sg-f" accept="image/*"></label>
        ${P.signature ? '<button type="button" class="btn ghost sm" id="sg-d" style="justify-self:start">Use the original signature</button>' : ""}</fieldset>
      <label>Sign out automatically after no activity for<select name="idle">${[[0, "Never"], [15, "15 minutes"], [30, "30 minutes"], [60, "1 hour"], [120, "2 hours"]].map(([v, l]) => opt(v, l, v === (P.idleMins ?? 30))).join("")}</select></label>
      <p class="hint" style="margin-top:-.6rem">Protects phones and computers left open. Staff sign in again with their own password.</p>
      <p class="err" role="alert"></p><div><button class="btn">Save details</button></div></form>`;
    let sig = P.signature || "";
    $("#sg-f").onchange = async (e) => { const fl = e.target.files[0]; if (!fl) return; try { sig = await readSignature(fl); $("#sg-i").src = sig; toast("Signature ready. Press Save details."); } catch (x) { toast(x.message, true); } };
    $("#sg-d") && ($("#sg-d").onclick = () => { sig = ""; $("#sg-i").src = SIG; });
    ad.insertAdjacentHTML("beforeend", `<div class="card" style="max-width:640px;margin-top:1.5rem"><h2>Backup</h2><p class="mute" style="margin:-.5rem 0 1rem">Download a copy of all the restaurant's records (sales, stock, purchases, expenses, debts, staff, logs) as one file. Keep it somewhere safe, for example once a week.</p><button class="btn ghost" id="bk">Download full backup</button></div>`);
    $("#bk").onclick = backup;
    $("#rs").onsubmit = async (e) => {
      e.preventDefault(); const f = e.target; if (!f.n.value.trim()) return (f.querySelector(".err").textContent = "Enter the restaurant name.");
      const bt = writeBatch(db); bt.update(doc(db, "settings", "main"), { name: f.n.value.trim(), address: f.a.value.trim(), phone: f.p.value.trim(), footer: f.f.value.trim(), blockSales: f.b.checked, signature: sig, idleMins: +f.idle.value,
        packPrice: Math.max(0, Math.round(num(f.pp.value))), packInv: f.pi.value, delivFee: Math.max(0, Math.round(num(f.df.value))), handover: f.ho.checked });
      lg(bt, "Changed restaurant details", f.b.checked ? "Sell-only-what-is-at-counter ON" : "Sell-only-what-is-at-counter OFF");
      try { await commit(bt); toast("Details saved"); } catch (x) { f.querySelector(".err").textContent = x.message; }
    };
  } else ad.innerHTML = `<div class="card" style="margin-top:1.25rem"><p class="mute" style="margin-bottom:1rem">The last 300 sensitive actions: approvals, permission changes, price changes, cancelled sales and stock corrections. Entries cannot be edited or deleted by anyone.</p><div class="tw" id="lg-l"></div></div>`;
  RENDER.admin();
}
async function saveRoles() {
  const rows = $$("#mx tr[data-r]"), roles = {}, changed = new Set();
  rows.forEach((r) => { const k = r.dataset.r, perms = $$("input[data-p]:checked", r).map((c) => c.dataset.p), old = roleOf(k)?.[2] || [];
    roles[k] = { name: roleOf(k)[1], perms }; if ([...perms].sort().join() !== [...old].sort().join()) changed.add(k); });
  const bt = writeBatch(db); bt.update(doc(db, "settings", "main"), { roles });
  let n = 0; S.staff.forEach((u) => { if (u.id !== S.set?.ownerUid && changed.has(u.role) && u.status !== "removed") { bt.update(doc(db, "users", u.id), { perms: Object.fromEntries(roles[u.role].perms.map((p) => [p, true])) }); n++; } });
  lg(bt, "Changed role permissions", [...changed].map((k) => `${roles[k].name}: ${roles[k].perms.map((p) => PERMN[p]).join(", ") || "nothing"}`).join(" · ") || "No change");
  try { await commit(bt); S.staffDirty = false; toast(changed.size ? `Saved. ${n} staff updated.` : "No changes."); RENDER.admin(); } catch (x) { toast(x.message, true); }
}
const roleSel = (cur) => `<select name="role" aria-label="Job title">${roleOf(cur) ? "" : opt("", "Choose a job title", true)}${roleList().map((r) => opt(r[0], r[1], r[0] === cur)).join("")}</select>`;
async function staffAct(e) {
  const b = e.target.closest("button[data-a]"); if (!b) return;
  const tr = b.closest("tr[data-id]"), s = S.staff.find((x) => x.id === tr.dataset.id); if (!s) return;
  const a = b.dataset.a, role = tr.querySelector("select[name=role]")?.value || s.role, perms = permsOf(role), rn = roleOf(role)?.[1] || role, br = tr.querySelector("select[name=br]")?.value || s.branch || "all";
  const label = s.name || s.email, bt = writeBatch(db), ref = doc(db, "users", s.id);
  if ((a === "approve" || a === "save" || a === "reactivate") && !roleOf(role)) return toast("Choose a job title for " + label + " first.", true);
  if ((a === "approve" || a === "save" || a === "reactivate") && !br) return toast("Choose which branch " + label + " works in.", true);
  if ((a === "approve" || a === "save" || a === "reactivate") && !Object.keys(perms).length) return toast(`The job "${rn}" has no boxes ticked. Tick its boxes in the table above first.`, true);
  const bn = br === "all" ? "all branches" : brName(br);
  if (a === "approve") { if (!s.emailVerified && !confirm(`${label} has not confirmed their email yet. Approve anyway?`)) return; bt.update(ref, { status: "active", role, perms, branch: br, approvedBy: S.u.uid, approvedAt: serverTimestamp() }); lg(bt, "Approved staff", `${label} as ${rn}, ${bn}`); }
  if (a === "save") { bt.update(ref, { role, perms, branch: br }); lg(bt, "Changed staff", `${label} → ${rn}, ${bn}`); }
  if (a === "reactivate") { bt.update(ref, { status: "active", role, perms, branch: br }); lg(bt, "Gave access again", `${label} as ${rn}, ${bn}`); }
  if (a === "suspend") { if (!confirm(`Suspend ${label}? They are signed out and cannot use the system until you give access again.`)) return; bt.update(ref, { status: "suspended", suspendedAt: serverTimestamp() }); lg(bt, "Suspended staff", label); }
  const openT = (S.raw.tills || []).find((t) => t.by === s.id && t.status === "open");
  if ((a === "remove" || a === "suspend") && openT) toast(`${label} still has a till open in ${brName(openT.branch)}. Close it from Financial reports → Till closings, counting the drawer with a witness.`, true);
  if (a === "remove") { if (!confirm(`Remove ${label}? Use this when someone has left the job. They lose access at once and cannot request access again with this email. Their past records stay.`)) return; bt.update(ref, { status: "removed", removedAt: serverTimestamp() }); lg(bt, "Removed staff", label); }
  if (a === "decline") { if (!confirm(`Decline the request from ${label}?`)) return; bt.update(ref, { status: "removed" }); lg(bt, "Declined access request", label); }
  b.disabled = true;
  try { await commit(bt); if (S.roleDraft) delete S.roleDraft[s.id]; toast(a === "suspend" ? `${label} is suspended and signed out.` : a === "remove" ? `${label} has been removed.` : "Saved"); RENDER.admin(); } catch (x) { toast(x.message, true); }
  b.disabled = false;
}
function staffTable(L, kind) {
  if (!L.length) return empty(kind === "pend" ? "No new requests." : kind === "act" ? "No active staff yet." : "None.");
  const badge = (s) => kind === "pend" ? '<span class="b warn">Waiting</span>' : s.status === "active" ? '<span class="b ok">Active</span>' : s.status === "suspended" ? '<span class="b bad">Suspended</span>' : '<span class="b grey">Removed</span>';
  const dr = (s) => S.roleDraft?.[s.id] || {}, brSelS = (s) => { const v = dr(s).br || s.branch || (multiBr() ? "" : "all");
    return `<select name="br" aria-label="Branch">${v ? "" : opt("", "Choose a branch", true)}${opt("all", "All branches", v === "all")}${brList().map((b) => opt(b.id, b.name, b.id === v)).join("")}</select>`; };
  return `<div class="tw"><table class="stt"><thead><tr><th>Name</th><th>Job title</th><th>Branch</th><th>Status</th><th>Since</th><th>Actions</th></tr></thead><tbody>${L.map((s) => `<tr data-id="${s.id}">
    <td><b>${esc(s.name || s.email)}</b><br><small>${esc(s.email || "")}</small><br>${s.emailVerified ? '<span class="b ok">Email confirmed</span>' : '<span class="b warn">Email not confirmed</span>'}</td>
    <td>${roleSel(dr(s).role || (kind === "pend" ? (roleOf(s.role) ? s.role : "cashier") : s.role))}</td><td>${brSelS(s)}</td><td>${badge(s)}</td>
    <td><small>${s.createdAt ? esc(fDT(toD(s.createdAt))) : ""}</small></td>
    <td><div class="row">${kind === "pend" ? '<button type="button" class="btn ok sm" data-a="approve">Approve</button><button type="button" class="btn danger sm" data-a="decline">Decline</button>'
      : s.status === "active" ? `<button type="button" class="btn sm" data-a="save"${S.roleDraft?.[s.id] ? "" : " hidden"}>Save</button><button type="button" class="btn ghost sm" data-a="suspend" title="Stop access for now, for example during a query or leave">Suspend</button><button type="button" class="btn danger sm" data-a="remove" title="The person has left the job">Remove</button>`
      : s.status === "suspended" ? '<button type="button" class="btn sm" data-a="reactivate">Give access again</button><button type="button" class="btn danger sm" data-a="remove">Remove</button>'
      : '<button type="button" class="btn ghost sm" data-a="reactivate">Give access again</button>'}</div></td></tr>`).join("")}</tbody></table></div>`;
}
function brDlg(b) {
  const n = !b;
  modal({
    title: n ? "Add a branch" : "Edit " + esc(b.name),
    body: `<label>Branch name<input name="n" maxlength="40" value="${esc(b?.name || "")}" placeholder="e.g. GRA branch"></label><label>Location<input name="l" maxlength="80" value="${esc(b?.location || "")}" placeholder="e.g. 5 Tombia Street, GRA Phase 2, Port Harcourt"></label>
      ${n ? `<label>Start its stock list by copying<select name="c">${opt("", "Nothing (empty stock list)")}${brList().map((x, k) => opt(x.id, x.name + "'s items (quantities start at 0)", k === 0)).join("")}</select></label>` : ""}`,
    onSubmit: async (f) => {
      const name = f.n.value.trim(); if (!name) fail("Enter the branch name.");
      if (brList().some((x) => x.name.toLowerCase() === name.toLowerCase() && x.id !== b?.id)) fail("Another branch has this name.");
      const bt = writeBatch(db); let L;
      if (n) {
        const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 16) + "-" + Math.random().toString(36).slice(2, 5);
        L = [...brList(), { id, name, location: f.l.value.trim() }];
        if (f.c.value) S.invAll.filter((i) => (i.branch || "main") === f.c.value && i.active !== false).forEach((i) => bt.set(doc(col("inventory")),
          { name: i.name, cat: i.cat || "", unit: i.unit, useUnit: i.useUnit || i.unit, per: per(i), low: lowAt(i), reorder: i.reorder || 0, cost: i.cost || 0, qty: 0, cold: { kitchen: 0, fridge: 0, freezer: 0 }, active: true, branch: id }));
        lg(bt, "Added branch", name);
      } else { L = brList().map((x) => (x.id === b.id ? { ...x, name, location: f.l.value.trim() } : x)); lg(bt, "Edited branch", name); }
      bt.update(doc(db, "settings", "main"), { branches: L });
      await commit(bt); toast(n ? `${name} added. Switch to it at the top of the page.` : "Saved");
    }
  });
}
async function backup() {
  const b = $("#bk"); b.disabled = true; b.textContent = "Preparing…";
  try {
    const out = { restaurant: S.set?.name, exportedAt: fDT(new Date()) };
    for (const c of ["settings", "users", "menu", "inventory", "orders", "production", "transfers", "writeoffs", "purchases", "expenses", "adjustments", "moves", "debts", "debtpays", "tills", "logs"])
      out[c] = (await getDocs(col(c))).docs.map((d) => ({ id: d.id, ...JSON.parse(JSON.stringify(d.data(), (k, v) => (v && typeof v.toDate === "function" ? v.toDate().toISOString() : v))) }));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: "application/json" }));
    a.download = `${(S.set?.name || "savoria").replace(/\W+/g, "-")}-backup-${ymd(new Date())}.json`; document.body.append(a); a.click(); a.remove();
    const bt = writeBatch(db); lg(bt, "Downloaded backup", ""); commit(bt).catch(() => { });
  } catch (e) { toast("Backup failed: " + errMsg(e), true); }
  b.disabled = false; b.textContent = "Download full backup";
}
// Signature for the receipt stamp: make the paper white transparent and keep the ink
function readSignature(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const W = Math.min(360, img.width), H = Math.round(img.height * W / img.width), c = document.createElement("canvas"); c.width = W; c.height = H;
      const x = c.getContext("2d"); x.drawImage(img, 0, 0, W, H); const d = x.getImageData(0, 0, W, H), p = d.data;
      let minX = W, minY = H, maxX = 0, maxY = 0;
      for (let i = 0; i < p.length; i += 4) { const l = (p[i] + p[i + 1] + p[i + 2]) / 3, a = Math.max(0, Math.min(255, (178 - l) * 255 / 50)); p[i] = 20; p[i + 1] = 40; p[i + 2] = 110; p[i + 3] = a;
        if (a > 40) { const k = i / 4, px = k % W, py = (k - px) / W; minX = Math.min(minX, px); maxX = Math.max(maxX, px); minY = Math.min(minY, py); maxY = Math.max(maxY, py); } }
      x.putImageData(d, 0, 0); URL.revokeObjectURL(url);
      if (maxX <= minX) return rej(new Error("No signature found in that picture. Sign in dark ink on white paper and try again."));
      const o = document.createElement("canvas"); o.width = maxX - minX + 1; o.height = maxY - minY + 1; o.getContext("2d").drawImage(c, minX, minY, o.width, o.height, 0, 0, o.width, o.height);
      res(o.toDataURL("image/png"));
    };
    img.onerror = () => rej(new Error("Could not read that picture.")); img.src = url;
  });
}
RENDER.admin = () => {
  const t = S.adminTab;
  if (t === "staff") {
    if (S.staffDirty) return;
    const L = S.staff.filter((s) => s.id !== S.set?.ownerUid), R = roleList(), cnt = (k) => L.filter((s) => s.status === "active" && s.role === k).length;
    $("#mx").innerHTML = `<table class="mx"><thead><tr><th class="rc" scope="col">Job title</th>${PERMS.map((p) => `<th scope="col" title="${esc(p[2])}"><span>${p[1]}</span></th>`).join("")}</tr></thead><tbody>
      <tr class="lock"><th class="rc" scope="row">Admin (owner)<small>You · everything</small></th>${PERMS.map((p) => `<td><input type="checkbox" checked disabled aria-label="Admin: ${p[1]}"></td>`).join("")}</tr>
      ${R.map((r) => `<tr data-r="${r[0]}"><th class="rc" scope="row">${esc(r[1])}<small>${cnt(r[0])} staff</small></th>${PERMS.map((p) => `<td><input type="checkbox" data-p="${p[0]}"${r[2].includes(p[0]) ? " checked" : ""} aria-label="${esc(r[1])}: ${p[1]}"></td>`).join("")}</tr>`).join("")}</tbody></table>`;
    $("#mx-s").disabled = true; $("#mx-m").textContent = "";
    const pend = L.filter((s) => !["active", "suspended", "removed"].includes(s.status));
    const act = L.filter((s) => s.status === "active").sort((a, b) => rank(a.role) - rank(b.role) || (a.name || "").localeCompare(b.name || ""));
    const off = L.filter((s) => s.status === "suspended" || s.status === "removed");
    $("#st").innerHTML = `${pend.length ? `<h3 style="margin-bottom:.6rem">Waiting for approval (${pend.length})</h3>${staffTable(pend, "pend")}<div style="height:1.2rem"></div>` : ""}
      <h3 style="margin-bottom:.6rem">Active staff (${act.length})</h3>${staffTable(act, "act")}
      ${off.length ? `<details style="margin-top:1.2rem"><summary><b>Suspended or removed (${off.length})</b></summary>${staffTable(off, "off")}</details>` : ""}`;
  } else if (t === "menu") {
    const q = ($("#mn-q")?.value || "").toLowerCase(), L = S.menu.filter((m) => !q || m.name.toLowerCase().includes(q));
    const track = (m) => m.kind === "cooked" ? `Cooked · 1 ${esc(m.container || "cooler")} = ${r2(m.perC || 0)}` : m.kind === "stock" ? `From store: ${esc(inv(m.invId)?.name || "not linked")}` : "Not tracked";
    $("#mn-l").innerHTML = L.length ? `<table><thead><tr><th>Name</th><th>Category</th><th class="n">Price</th><th>Stock tracking</th><th>Status</th><th></th></tr></thead><tbody>
      ${L.map((m) => `<tr><td><b>${esc(m.name)}</b></td><td>${esc(m.cat || "")}</td><td class="n">${money(m.price)}<br><small>per ${esc(m.unit || "plate")}</small>${m.promo?.price ? `<br>${promoBadge(m)}` : ""}</td><td>${track(m)}</td><td>${m.active === false ? '<span class="b grey">Hidden</span>' : '<span class="b ok">On sale</span>'}</td><td><button class="btn ghost sm" data-id="${m.id}">Edit</button></td></tr>`).join("")}</tbody></table>` : empty("No menu items yet.");
    const H = S.logs.filter((l) => l.action === "Price change");
    $("#mn-h").innerHTML = OWNER ? tbl(["Time", "Change", "By"], H.map((l) => [fShort(l.at), esc(l.details), esc(l.byName)]), "No price changes yet.") : empty("Only the owner can see the price history.");
  } else if (t === "br") {
    $("#br-l").innerHTML = tbl(["Branch", "Location", "#Active staff", "#Stock items", ""], brList().map((b) => [`<b>${esc(b.name)}</b>`, esc(b.location || ""), S.staff.filter((u) => u.status === "active" && (u.branch === b.id)).length,
      S.invAll.filter((i) => (i.branch || "main") === b.id && i.active !== false).length, `<button class="btn ghost sm" data-id="${b.id}">Edit</button>`]));
  } else if (t === "log") {
    $("#lg-l").innerHTML = tbl(["Time (WAT)", "Who", "Action", "Details"], S.logs.map((l) => [fShort(l.at), esc(l.byName), `<b>${esc(l.action)}</b>`, esc(l.details)]), "No activity yet.");
  }
};
const promoBadge = (m) => { const p = m.promo, t = ymd(new Date()); if (!p?.price) return "";
  return p.to < t ? `<span class="b grey">${esc(p.label || "Special")} ended</span>` : p.from > t ? `<span class="b info">${esc(p.label || "Special")} ${money(p.price)} from ${esc(fDate(atYmd(p.from)))}</span>` : `<span class="b warn">${esc(p.label || "Special")} ${money(p.price)} to ${esc(fDate(atYmd(p.to)))}</span>`; };
// Set a special price on many items at once, e.g. 10% off all rice dishes for Christmas
function promoDlg() {
  const cats = [...new Set(S.menu.filter((m) => m.active !== false).map((m) => m.cat || "Other"))].sort(catSort), t = ymd(new Date());
  modal({
    title: "Festive or special prices", submit: "Apply special prices", wide: true,
    body: `<p class="mute">Choose the dates and the discount. From the start date the Sales screen uses the special price; after the end date the normal price comes back by itself. Receipts show both prices.</p>
      <div class="grid2"><label>Name shown to staff and on receipts<input name="l" maxlength="30" value="Christmas price"></label><span></span>
      <label>Starts on<input name="a" type="date" value="${t}"></label><label>Ends on (last day)<input name="b" type="date" value="${addDays(t, 7)}"></label></div>
      <div class="grid2"><label>Discount<select name="k"><option value="pct">Percentage off</option><option value="amt">Naira off each item</option></select></label><label>How much<input name="v" type="number" min="1" step="1" value="10"></label></div>
      <fieldset style="border:0"><legend style="font-weight:600;margin-bottom:.4rem">Which items</legend><div class="row">${cats.map((c) => `<label style="display:flex;gap:.4rem;align-items:center;font-weight:400"><input type="checkbox" name="c" value="${esc(c)}"> ${esc(c)}</label>`).join("")}</div></fieldset>
      <div class="tw" id="pr-x"></div>
      ${S.menu.some((m) => m.promo?.price) ? '<button type="button" class="btn danger sm" id="pr-end" style="justify-self:start">End all special prices now</button>' : ""}`,
    onOpen: (f) => {
      const up = () => { const L = pList(f); $("#pr-x").innerHTML = L.length ? tbl(["Item", "#Normal", "#Special"], L.map(([m, p]) => [esc(m.name), money(m.price), `<b>${money(p)}</b>`])) : '<p class="mute">Tick at least one group of items.</p>'; };
      f.oninput = up; f.onchange = up; up();
      $("#pr-end") && ($("#pr-end").onclick = async () => { if (!confirm("End every special price now? Normal prices return at once.")) return; const bt = writeBatch(db);
        S.menu.filter((m) => m.promo?.price).forEach((m) => bt.update(doc(db, "menu", m.id), { promo: null })); lg(bt, "Ended special prices", ""); await commit(bt); $("#dlg").close(); toast("Special prices ended. Normal prices are back."); });
    },
    onSubmit: async (f) => {
      const L = pList(f), a = f.a.value, b = f.b.value, l = f.l.value.trim() || "Special price";
      if (!a || !b) fail("Choose the start and end dates."); if (b < a) fail("The end date is before the start date."); if (!L.length) fail("Tick at least one group of items.");
      if (L.some(([m, p]) => p <= 0)) fail("The discount is bigger than some prices.");
      const bt = writeBatch(db); L.forEach(([m, p]) => bt.update(doc(db, "menu", m.id), { promo: { price: p, from: a, to: b, label: l } }));
      lg(bt, "Price change", `${l}: ${L.length} items, ${f.k.value === "pct" ? f.v.value + "% off" : money(num(f.v.value)) + " off"}, ${fDate(atYmd(a))} to ${fDate(atYmd(b))}`);
      await commit(bt); toast(`${l} set on ${L.length} items.`);
    }
  });
}
const pList = (f) => { const cs = $$("input[name=c]:checked", f).map((c) => c.value), v = num(f.v.value);
  return S.menu.filter((m) => m.active !== false && cs.includes(m.cat || "Other")).map((m) => [m, Math.round(f.k.value === "pct" ? m.price * (1 - v / 100) : m.price - v)]); };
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
      <details${m.promo?.price ? " open" : ""}><summary style="font-weight:600;min-height:40px;display:flex;align-items:center;cursor:pointer">Special price for a period (optional)</summary>
        <div class="grid2" style="margin-top:.6rem"><label>Special price (₦)<input name="sp" type="number" min="1" step="1" value="${m.promo?.price || ""}"></label><label>Name<input name="sl" maxlength="30" value="${esc(m.promo?.label || "")}" placeholder="e.g. Christmas price"></label>
        <label>From<input name="sa" type="date" value="${m.promo?.from || ""}"></label><label>To (last day)<input name="sb" type="date" value="${m.promo?.to || ""}"></label></div>
        <p class="hint">After the last day the normal price above comes back by itself. Leave the special price empty to have none.</p></details>
      <label>How is it tracked?<select name="k"><option value="cooked"${m.kind === "cooked" ? " selected" : ""}>Cooked in the kitchen (rice, soups, proteins, small chops)</option><option value="stock"${m.kind === "stock" ? " selected" : ""}>Taken straight from the store (bottled drinks, packaged items)</option><option value="none"${m.kind === "none" ? " selected" : ""}>Not tracked</option></select></label>
      <div id="k-c" style="display:grid;gap:1rem">
        <div class="grid2"><label>Cooked food is kept in a<input name="ct" list="cont" maxlength="20" value="${esc(m.container || "cooler")}"></label><label><span id="pc-l">How many per container?</span><input name="pc" type="number" min="1" step="1" value="${m.perC || ""}"></label></div>
        <div><h3>Recipe for 1 <span class="ctn">${esc(m.container || "cooler")}</span></h3><p class="hint">Ingredients used to cook one container. These pre-fill the kitchen's cooking form. Amounts are in each item's kitchen unit (paint, cup, piece…).</p></div>
        <div class="lines" id="rls">${(m.recipe || []).map((r) => recLine(inv(r.inv)?.id || r.inv, r.qty)).join("") || recLine()}</div><div><button type="button" class="btn ghost sm" id="rl-a">+ Add ingredient</button></div>
        <div class="note" id="mx"></div></div>
      <div id="k-s" class="grid2"><label>Store item<select name="si">${'<option value="">Choose item</option>' + S.inv.filter((i) => i.active !== false).map((i) => opt(i.id, i.name, i.id === inv(m.invId)?.id)).join("")}</select></label><label><span id="up-l">How many used per sale?</span><input name="up" type="number" min="0.01" step="any" value="${m.usePer || 1}"></label></div>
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
      const sp = Math.round(num(f.sp.value));
      if (sp > 0) { if (!f.sa.value || !f.sb.value) fail("Choose the dates for the special price."); if (f.sb.value < f.sa.value) fail("The special price ends before it starts.");
        d.promo = { price: sp, from: f.sa.value, to: f.sb.value, label: f.sl.value.trim() || "Special price" }; } else d.promo = null;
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
        if (sp > 0 && (sp !== m.promo?.price || f.sa.value !== m.promo?.from || f.sb.value !== m.promo?.to)) lg(bt, "Price change", `${name}: ${d.promo.label} ${money(sp)} from ${fDate(atYmd(f.sa.value))} to ${fDate(atYmd(f.sb.value))}`);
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
    ["vegoil", "Vegetable oil", "Oil", "jerrycan (25L)", "litre", 25, 1], ["palmoil", "Palm oil", "Oil", "jerrycan (25L)", "litre", 25, 1], ["gnoil", "Groundnut oil", "Oil", "jerrycan (25L)", "litre", 25, 1], ["drypep", "Dry pepper (ground)", "Spices & seasoning", "paint", "cup", 16, 1],
    ["tomato", "Fresh tomatoes", "Vegetables", "basket", "paint", 4, 1], ["pepper", "Fresh pepper", "Vegetables", "basket", "paint", 4, 1], ["onion", "Onions", "Vegetables", "bag", "paint", 12, 1],
    ["okra", "Okra", "Vegetables", "basket", "paint", 4, 1], ["ugwu", "Ugwu (pumpkin leaf)", "Vegetables", "bundle", "bundle", 1, 5], ["plantain", "Plantain", "Vegetables", "bunch", "finger", 15, 2],
    ["tpaste", "Tomato paste", "Spices & seasoning", "carton", "sachet", 50, 1], ["salt", "Salt", "Spices & seasoning", "bag", "tablespoon", 1600, 1], ["maggi", "Maggi / seasoning cubes", "Spices & seasoning", "pack", "cube", 100, 2],
    ["curry", "Curry", "Spices & seasoning", "carton", "sachet", 50, 1], ["thyme", "Thyme", "Spices & seasoning", "carton", "sachet", 50, 1], ["crayfish", "Crayfish", "Spices & seasoning", "paint", "cup", 16, 1],
    ["chicken", "Chicken", "Protein", "carton", "piece", 40, 1], ["turkey", "Turkey", "Protein", "carton", "piece", 30, 1], ["beef", "Beef", "Protein", "kg", "kg", 1, 5],
    ["goat", "Goat meat", "Protein", "kg", "kg", 1, 5], ["fish", "Croaker fish", "Protein", "carton", "fish", 20, 1], ["catfish", "Catfish", "Protein", "kg", "kg", 1, 3],
    ["gas", "Cooking gas", "Gas & others", "cylinder (12.5kg)", "kg", 12.5, 1], ["packs", "Takeaway packs", "Packaging", "carton", "piece", 200, 1],
    ["water", "Table water (75cl)", "Drinks", "pack", "bottle", 12, 3], ["coke", "Coca-Cola (50cl)", "Drinks", "pack", "bottle", 12, 2], ["fanta", "Fanta (50cl)", "Drinks", "pack", "bottle", 12, 2],
    ["sprite", "Sprite (50cl)", "Drinks", "pack", "bottle", 12, 2], ["malt", "Maltina", "Drinks", "pack", "can", 24, 1], ["juice", "Chivita juice (1L)", "Drinks", "carton", "pack", 10, 1],
    ["yog", "Hollandia yoghurt", "Drinks", "carton", "bottle", 12, 1], ["heineken", "Heineken", "Drinks", "crate", "bottle", 12, 1], ["guinness", "Guinness stout", "Drinks", "crate", "bottle", 12, 1]
  ];
  const ids = {}, bt = writeBatch(db);
  I.forEach(([k, name, cat, unit, uu, p, r]) => { const ref = doc(col("inventory")); ids[k] = ref.id; const low = suggestLow({ name, useUnit: uu, per: p, reorder: r }); bt.set(ref, { name, cat, unit, useUnit: uu, per: p, low, reorder: r2(low / p), cost: 0, qty: 0, active: true }); });
  const R = (o) => Object.entries(o).map(([k, q]) => ({ inv: ids[k], qty: q }));
  // name, category, price, sold per, kind, container, per container, recipe (per container) or store item
  const M = [
    ["Jollof rice", "Rice", 3000, "plate", "cooked", "cooler", 50, { rice: 2, vegoil: 1.5, tpaste: 4, tomato: 0.5, pepper: 0.3, onion: 0.3, maggi: 10, curry: 1, thyme: 1, salt: 3 }],
    ["Fried rice", "Rice", 3200, "plate", "cooked", "cooler", 50, { rice: 2, vegoil: 1, onion: 0.2, maggi: 10, curry: 2, thyme: 1, salt: 3 }],
    ["Basmati jollof rice", "Rice", 4500, "plate", "cooked", "cooler", 40, { basmati: 2, vegoil: 1.5, tpaste: 4, tomato: 0.5, pepper: 0.3, onion: 0.3, maggi: 10, salt: 3 }],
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
