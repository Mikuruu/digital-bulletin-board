import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";


export const firebaseConfig = {

  apiKey: "AIzaSyC52IYBmZGQy7YKgZ8pe5Jk6ri5CdFbuLE",
  
  authDomain: "ctu-bulletin.firebaseapp.com",

  projectId: "ctu-bulletin",

  storageBucket: "ctu-bulletin.firebasestorage.app",

  messagingSenderId: "527687434467",

  appId: "1:527687434467:web:5812f7e6335e72f4d745d6",

  measurementId: "G-GLSTWC2H8Y"


};


export const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

export const auth = getAuth(app);
