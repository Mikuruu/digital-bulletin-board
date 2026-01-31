import { db } from "../firebase/firebaseConfig.js";

import {

  collection,

  query,

  where,

  orderBy,

  onSnapshot

} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";


// =======================

// DOM ELEMENTS

// =======================

const announcementsContainer = document.getElementById("announcements");

const eventsContainer = document.getElementById("events");

const weatherDiv = document.getElementById("weather");


// =======================

// TIME HELPER

// =======================

function nowTimestamp() {

  return new Date();

}


// =======================

// RENDER FUNCTION

// =======================

function renderItems(container, data) {

  container.innerHTML = "";


  if (data.length === 0) {

    container.innerHTML = "<p style='opacity:.6'>No active content</p>";

    return;

  }


  data.forEach(item => {

    const div = document.createElement("div");

    div.className = "announcement";

    div.innerHTML = `

      <h3>${item.title}</h3>

      <p>${item.content}</p>

    `;

    container.appendChild(div);

  });

}


// =======================

// FIRESTORE LISTENERS

// =======================

function listenAnnouncements() {
  const now = new Date();

  const q = query(
    collection(db, "announcements"),
    where("startDate", "<=", now),
    orderBy("startDate", "desc")
  );

  onSnapshot(
    q,
    (snapshot) => {
      const now2 = new Date();

      const data = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(item => {
          const end = item.endDate?.toDate ? item.endDate.toDate() : item.endDate;
          return end && end >= now2;
        });

      renderItems(announcementsContainer, data);
    },
    (err) => {
      console.error("Announcements snapshot error:", err);
    }
  );
}



function listenEvents() {
  const now = new Date();

  const q = query(
    collection(db, "events"),
    where("startDate", "<=", now),
    orderBy("startDate", "asc")
  );

  onSnapshot(
    q,
    (snapshot) => {
      const now2 = new Date();

      const data = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(item => {
          const end = item.endDate?.toDate ? item.endDate.toDate() : item.endDate;
          return end && end >= now2;
        });

      renderItems(eventsContainer, data);
    },
    (err) => {
      console.error("Events snapshot error:", err);
    }
  );
}



// =======================

// WEATHER PLACEHOLDER

// =======================

function loadWeather() {
  const API_KEY = "f5168c305674a67a705409181a80046d";

  // Use coordinates to avoid "city not found" issues
  // San Francisco, Camotes (approx.)
  const LAT = 10.650;
  const LON = 124.350;

  fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${LAT}&lon=${LON}&units=metric&appid=${API_KEY}`)
    .then(res => res.json())
    .then(data => {
      if (data.cod && Number(data.cod) !== 200) {
        console.error("OpenWeatherMap error:", data);
        weatherDiv.textContent = "Weather unavailable";
        return;
      }

      const temp = Math.round(data.main.temp);
      const desc = data.weather?.[0]?.description || "Unknown";

      // Capitalize each word
      const prettyDesc = desc
        .split(" ")
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");

      weatherDiv.textContent = `Camotes, Cebu: ${temp}°C | ${prettyDesc}`;
    })
    .catch(err => {
      console.error("Weather fetch failed:", err);
      weatherDiv.textContent = "Weather unavailable";
    });
}


// =======================

// FAILSAFE AUTO-REFRESH

// =======================

setInterval(() => {

  location.reload();

}, 1000 * 60 * 30); // every 30 minutes


// =======================

// ADMIN REDIRECT (DISPLAY)

// =======================

const adminLink = document.getElementById("adminLink");


if (adminLink) {

  adminLink.addEventListener("click", () => {

    window.location.href = "../admin/index.html";

  });

}



// =======================

// INIT DISPLAY APP

// =======================

loadWeather();

listenAnnouncements();

listenEvents();
