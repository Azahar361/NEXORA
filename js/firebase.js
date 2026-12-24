import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyBbE_zZOCIwyBDqJb86T_reAH7jJzVWWMQ",
    authDomain: "nexora-19584.firebaseapp.com",
    projectId: "nexora-19584",
    storageBucket: "nexora-19584.firebasestorage.app",
    messagingSenderId: "698544980815",
    appId: "1:698544980815:web:29ae96e76a80e4755fbb3a"
};

// admin page ka login customer se alag
const appName = location.pathname.includes("admin") ? "admin" : "[DEFAULT]";

const app = initializeApp(firebaseConfig, appName);
export const db = getFirestore(app);
export const auth = getAuth(app);