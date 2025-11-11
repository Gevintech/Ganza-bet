// firebase.js - Firebase initialization + helper functions
// Uses the modular SDK from CDN loaded with modules in index & app pages.

// Exported helpers:
// - auth (Firebase auth object) for onAuthStateChanged usage.
// - createUser(email,password) -> creates user & initializes coins to 999999 in Realtime DB then signs in
// - signInUser(email,password) -> signs in existing user
// - signOutUser() -> signs out
// - getUserCoins(uid) -> returns coins (number) or null
// - onAuthReady(callback) -> runs callback(user) once auth state is known

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-analytics.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { getDatabase, ref, set, get, child } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-database.js";

// Your provided firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCwUFo1k8jqgE2FLSILhV1I9rf1M7x5S_4",
  authDomain: "make-money-7aea2.firebaseapp.com",
  databaseURL: "https://make-money-7aea2-default-rtdb.firebaseio.com",
  projectId: "make-money-7aea2",
  storageBucket: "make-money-7aea2.firebasestorage.app",
  messagingSenderId: "584084915395",
  appId: "1:584084915395:web:a5cb8ef3410a1312048e76",
  measurementId: "G-ZQJ3M74ERQ"
};

const app = initializeApp(firebaseConfig);
try { getAnalytics(app); } catch(e) { /* analytics may not initialize in some envs */ }

export const auth = getAuth(app);
const db = getDatabase(app);

// Create user and initialize default coins = 999999
export async function createUser(email, password){
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  // set default coins in Realtime DB
  await set(ref(db, 'users/' + user.uid + '/coins'), 999999);
  return user;
}

// Sign in existing user
export async function signInUser(email, password){
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

// Sign out
export async function signOutUser(){
  return await signOut(auth);
}

// Get user coins from DB (returns number or null)
export async function getUserCoins(uid){
  try{
    const dbRef = ref(db);
    const snap = await get(child(dbRef, `users/${uid}/coins`));
    if (snap.exists()) return snap.val();
    return null;
  }catch(e){
    console.error('getUserCoins error', e);
    return null;
  }
}

// Helper: wait until auth state is known then call cb(user)
export function onAuthReady(cb){
  const unsub = onAuthStateChanged(auth, (user) => {
    cb(user);
    unsub();
  });
}

export { createUserWithEmailAndPassword as _createUserWithEmailAndPassword };