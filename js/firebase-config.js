/**
 * Firebase Configuration & Shared SDK Exports (Firebase v13.4.0 ES6 Modules)
 *
 * Replace ADMIN_EMAIL with the exact email address authorized to access
 * the Customize CMS dashboard (customize.html).
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

// ============================================================================
// Admin Authorization Constant
// ============================================================================
export const ADMIN_EMAIL = "admin@example.com";

// ============================================================================
// Firebase Web App Configuration
// ============================================================================
export const firebaseConfig = {
  apiKey: "AIzaSyC7EEUA_FpgLXoNrb7ONlBcCIS30HL3f-Q",
  authDomain: "portfolio-assignment-ab13a.firebaseapp.com",
  projectId: "portfolio-assignment-ab13a",
  storageBucket: "portfolio-assignment-ab13a.firebasestorage.app",
  messagingSenderId: "604141798060",
  appId: "1:604141798060:web:fd8303ba35ac446c309509",
  measurementId: "G-9KXNBB4690"
};

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// Initialize Analytics safely (ad-blockers or local file:// may block it)
let analytics = null;
try {
  analytics = getAnalytics(app);
} catch (err) {
  console.info("Firebase Analytics skipped:", err?.message || err);
}
export { analytics };

// Initialize Core Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Firestore document reference for all portfolio content
export const CONTENT_DOC_REF = doc(db, "portfolio", "content");

// Re-export SDK helpers for modular usage across scripts
export {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  doc,
  getDoc,
  setDoc,
  ref,
  uploadBytes,
  getDownloadURL
};
