import { auth, db } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, updateProfile, signOut }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc, writeBatch, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = (s) => document.querySelector(s);
const say = (id, t) => { $(id).textContent = t; };
let owner = { name: '', email: '', uid: '' }, creating = false;
const go = () => location.replace('dashboard.html');

// Signed in already? If a restaurant exists, go to it. Otherwise show step 2.
onAuthStateChanged(auth, async (u) => {
  if (!u) { $('#f0').hidden = true; $('#f2').hidden = true; $('#f1').hidden = false; $('#n1').disabled = false; return; }
  if (creating) return;
  let p; try { p = await getDoc(doc(db, 'users', u.uid)); } catch (e) { p = null; }
  if (p && p.exists()) {
    // Signed in already: say so instead of silently jumping to the dashboard.
    $('#who0').textContent = 'You are signed in as ' + (u.email || 'this account') + '.';
    $('#f1').hidden = true; $('#f2').hidden = true; $('#f0').hidden = false; return;
  }
  owner = { uid: u.uid, email: u.email || '', name: owner.name || u.displayName || '' };
  $('#f1').hidden = true; $('#f2').hidden = false; $('#rn').focus();
});

$('#od').addEventListener('click', go);
$('#so0').addEventListener('click', () => signOut(auth));

$('#f1').addEventListener('submit', async (e) => {
  e.preventDefault(); say('#m1', '');
  const name = $('#on').value.trim(), em = $('#em').value.trim(), pw = $('#pw').value;
  if (!name || !em) return say('#m1', 'Enter your name and email.');
  if (pw.length < 8) return say('#m1', 'Use a password of at least 8 characters.');
  owner.name = name; $('#n1').disabled = true;
  try { const c = await createUserWithEmailAndPassword(auth, em, pw); await updateProfile(c.user, { displayName: name }).catch(() => {}); }
  catch (err) {
    const c = err.code || '';
    say('#m1', c === 'auth/email-already-in-use' ? 'That email already has an account. Sign in instead.'
      : c === 'auth/invalid-email' ? 'That email is not valid.'
      : c === 'auth/weak-password' ? 'Choose a stronger password.'
      : c === 'auth/network-request-failed' ? 'No internet connection. Try again.' : 'Could not create the account. Try again.');
    $('#n1').disabled = false;
  }
});

$('#gg').addEventListener('click', async () => {
  say('#m1', '');
  try { await signInWithPopup(auth, new GoogleAuthProvider()); }
  catch (err) {
    const c = err.code || '';
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return;
    say('#m1', c === 'auth/operation-not-allowed' ? 'Google sign-in is not switched on yet.'
      : c === 'auth/unauthorized-domain' ? 'This website address is not authorised in Firebase yet.' : 'Google sign-in failed. Try again.');
  }
});

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'restaurant';

$('#f2').addEventListener('submit', async (e) => {
  e.preventDefault(); say('#m2', '');
  const name = $('#rn').value.trim(), bn = $('#bn1').value.trim(), loc = $('#bl').value.trim(), cur = $('#cu').value.trim();
  if (!name || !bn || !cur) return say('#m2', 'Enter the restaurant name, a branch name and a currency symbol.');
  const rid = slug(name) + '-' + Math.random().toString(36).slice(2, 6);
  $('#n2').disabled = true; creating = true;
  try {
    const b = writeBatch(db);
    b.set(doc(db, 'restaurants', rid), { name, currency: cur, branches: [{ name: bn, location: loc }], ownerUid: owner.uid, createdAt: serverTimestamp() });
    b.set(doc(db, 'users', owner.uid), { rid, role: 'owner', name: owner.name, email: owner.email, active: true });
    await b.commit(); go();
  } catch (err) {
    console.error(err); creating = false; $('#n2').disabled = false;
    say('#m2', 'Could not create the restaurant. Check your internet and try again. If it keeps failing, the new database rules may not be published yet.');
  }
});
