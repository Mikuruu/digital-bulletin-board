import { auth } from "../firebase/firebaseConfig.js";

import {

  signInWithEmailAndPassword,

  onAuthStateChanged

} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";


const form = document.getElementById("loginForm");

const msg = document.getElementById("msg");


onAuthStateChanged(auth, (user) => {

  if (user) window.location.href = "dashboard.html";

});


form.addEventListener("submit", async (e) => {

  e.preventDefault();

  msg.textContent = "Logging in...";


  const email = document.getElementById("email").value.trim();

  const password = document.getElementById("password").value;


  try {

    await signInWithEmailAndPassword(auth, email, password);

    msg.textContent = "Success! Redirecting...";

    window.location.href = "dashboard.html";

  } catch (err) {

    msg.textContent = "Login failed: " + err.message;

  }

});