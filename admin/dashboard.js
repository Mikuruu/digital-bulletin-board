import { db, auth } from "../firebase/firebaseConfig.js";

import {

  collection,

  addDoc,

  deleteDoc,

  doc,

  updateDoc,

  onSnapshot,

  query,

  orderBy,

  Timestamp

} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";


import {

  onAuthStateChanged,

  signOut

} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";


// =======================

// AUTH GUARD

// =======================

onAuthStateChanged(auth, (user) => {

  if (!user) window.location.href = "index.html";

});


// =======================

// DOM

// =======================

const contentForm = document.getElementById("contentForm");

const formMsg = document.getElementById("formMsg");


const typeEl = document.getElementById("type");

const titleEl = document.getElementById("title");

const contentEl = document.getElementById("content");

const startEl = document.getElementById("startDate");

const endEl = document.getElementById("endDate");


const annList = document.getElementById("annList");

const eventList = document.getElementById("eventList");


const logoutBtn = document.getElementById("logoutBtn");

const cancelEditBtn = document.getElementById("cancelEditBtn");

const formTitle = document.getElementById("formTitle");

const saveBtn = document.getElementById("saveBtn");


// =======================

// STATE

// =======================

let editMode = false;

let editId = null;

let editCollection = null;


// =======================

// HELPERS

// =======================

function toTimestamp(datetimeLocalValue) {

  // datetime-local is like: "2026-02-01T13:30"

  const date = new Date(datetimeLocalValue);

  return Timestamp.fromDate(date);

}


function formatDate(ts) {

  if (!ts) return "";

  const d = ts.toDate ? ts.toDate() : new Date(ts);

  return d.toLocaleString();

}


function resetForm() {

  editMode = false;

  editId = null;

  editCollection = null;


  formTitle.textContent = "Create Content";

  saveBtn.textContent = "Save";

  cancelEditBtn.classList.add("hidden");


  contentForm.reset();

  formMsg.textContent = "";

}


// =======================

// LOGOUT

// =======================

logoutBtn.addEventListener("click", async () => {

  await signOut(auth);

  window.location.href = "index.html";

});


// =======================

// CANCEL EDIT

// =======================

cancelEditBtn.addEventListener("click", () => {

  resetForm();

});


// =======================

// CREATE / UPDATE

// =======================

contentForm.addEventListener("submit", async (e) => {

  e.preventDefault();

  formMsg.textContent = "";


  const collectionName = typeEl.value;

  const title = titleEl.value.trim();

  const content = contentEl.value.trim();

  const startDateVal = startEl.value;

  const endDateVal = endEl.value;


  if (!title || !content || !startDateVal || !endDateVal) {

    formMsg.textContent = "Please fill out all fields.";

    return;

  }


  const startDate = toTimestamp(startDateVal);

  const endDate = toTimestamp(endDateVal);


  if (endDate.toDate() <= startDate.toDate()) {

    formMsg.textContent = "End date must be later than start date.";

    return;

  }


  const payload = { title, content, startDate, endDate };


  try {

    if (!editMode) {

      await addDoc(collection(db, collectionName), payload);

      formMsg.textContent = "Saved successfully!";

      contentForm.reset();

    } else {

      await updateDoc(doc(db, editCollection, editId), payload);

      formMsg.textContent = "Updated successfully!";

      resetForm();

    }

  } catch (err) {

    formMsg.textContent = "Error: " + err.message;

  }

});


// =======================

// LIST RENDER

// =======================

function renderList(container, docs, collectionName) {

  container.innerHTML = "";


  if (docs.length === 0) {

    container.innerHTML = "<p style='opacity:.6'>No records yet.</p>";

    return;

  }


  docs.forEach((d) => {

    const item = d.data();

    const div = document.createElement("div");

    div.className = "item";


    div.innerHTML = `

      <h3>${item.title}</h3>

      <p>${item.content}</p>

      <small>Start: ${formatDate(item.startDate)}</small>

      <small>End: ${formatDate(item.endDate)}</small>


      <div class="actions">

        <button class="ghost" data-action="edit">Edit</button>

        <button class="danger" data-action="delete">Delete</button>

      </div>

    `;


    div.querySelector('[data-action="edit"]').addEventListener("click", () => {

      editMode = true;

      editId = d.id;

      editCollection = collectionName;


      formTitle.textContent = "Edit Content";

      saveBtn.textContent = "Update";

      cancelEditBtn.classList.remove("hidden");


      typeEl.value = collectionName;

      titleEl.value = item.title || "";

      contentEl.value = item.content || "";


      // Convert Firestore Timestamp -> datetime-local format

      const startD = item.startDate.toDate();

      const endD = item.endDate.toDate();


      startEl.value = startD.toISOString().slice(0,16);

      endEl.value = endD.toISOString().slice(0,16);


      formMsg.textContent = "Editing mode: update then click Update.";

      window.scrollTo({ top: 0, behavior: "smooth" });

    });


    div.querySelector('[data-action="delete"]').addEventListener("click", async () => {

      if (!confirm("Delete this record?")) return;

      await deleteDoc(doc(db, collectionName, d.id));

    });


    container.appendChild(div);

  });

}


// =======================

// REALTIME LISTENERS

// =======================

const annQ = query(collection(db, "announcements"), orderBy("startDate", "desc"));

onSnapshot(annQ, (snap) => {

  renderList(annList, snap.docs, "announcements");

});


const eventQ = query(collection(db, "events"), orderBy("startDate", "asc"));

onSnapshot(eventQ, (snap) => {

  renderList(eventList, snap.docs, "events");

});


// INIT

resetForm();