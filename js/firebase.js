
// Firebase connection.
// Security comes from authentication and Firestore security rules.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCaSQ8T5K3IBsuX1kxyuXWvm5t9E9FuG8Y",
  authDomain: "savoria-ops.firebaseapp.com",
  projectId: "savoria-ops",
  storageBucket: "savoria-ops.firebasestorage.app",
  messagingSenderId: "973253658772",
  appId: "1:973253658772:web:5f8bb9bb41c4bdf3038c81"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
