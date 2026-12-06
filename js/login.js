import { auth } from "./firebase.js";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, sendPasswordResetEmail }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
const $ = (s) => document.querySelector(s), msg = $('#msg'), btn = $('#go');
const say = (t, ok) => { msg.textContent = t; msg.style.color = ok ? '#1D5A37' : '#8A1F18'; };
const busy = (b) => { btn.disabled = b; btn.textContent = b ? 'Signing in...' : 'Sign in'; };
const done = () => location.replace('dashboard.html');
onAuthStateChanged(auth, (u) => { if (u) done(); });
if (location.search.includes('denied')) say('This account has not been given access. Ask the owner to add you.');

const EO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EX = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 20C5 20 1 12 1 12a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>';
const eye = $('#eye'); eye.innerHTML = EO;
eye.addEventListener('click', () => {
  const p = $('#pw'), show = p.type === 'password';
  p.type = show ? 'text' : 'password'; eye.innerHTML = show ? EX : EO;
  eye.setAttribute('aria-pressed', show); eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
});

$('#f').addEventListener('submit', async (e) => {
  e.preventDefault(); say('');
  const em = $('#em').value.trim(), pw = $('#pw').value;
  if (!em || !pw) return say('Enter your email and password.');
  busy(true);
  try { await signInWithEmailAndPassword(auth, em, pw); done(); }
  catch (err) {
    const c = err.code || '';
    say(c === 'auth/too-many-requests' ? 'Too many attempts. Wait a few minutes, or reset your password.'
      : c === 'auth/network-request-failed' ? 'No internet connection. Try again.'
      : c === 'auth/user-disabled' ? 'This account has been disabled. Contact the owner.'
      : 'Sign-in failed. Check your email and password.');
    busy(false);
  }
});

$('#forgot').addEventListener('click', async () => {
  const em = $('#em').value.trim();
  if (!em) return say('Type your email above first, then click "Forgot password?".');
  try { await sendPasswordResetEmail(auth, em); } catch (e) {}
  say('If that email has an account, a reset link is on its way. Check your spam folder too.', true);
});

$('#gg').addEventListener('click', async () => {
  say('');
  try { await signInWithPopup(auth, new GoogleAuthProvider()); done(); }
  catch (err) {
    const c = err.code || '';
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return;
    say(c === 'auth/operation-not-allowed' ? 'Google sign-in is not switched on yet.'
      : c === 'auth/unauthorized-domain' ? 'This website address is not authorised in Firebase yet.'
      : 'Google sign-in failed. Try again.');
  }
});
