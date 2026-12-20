import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";
import { getDatabase, ref, onValue, get } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "mining-smart-monitor.firebaseapp.com",
    databaseURL: "https://mining-smart-monitor-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "mining-smart-monitor",
    storageBucket: "mining-smart-monitor.firebasestorage.app",
    messagingSenderId: "1094229871352",
    appId: "1:1094229871352:web:8cb34a4f9ba4e87f1a890d",
    measurementId: "G-QFTTWH2BXK"
};
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const REGISTERED = {
    "xyz-123": { id: "XYZ-123" },
    "hwa26-zbt3moiz": { id: "XYZ-123" },
    "aditya": { id: "XYZ-123" }
};
const TEMP_WARN = 40;              // °C - same limits as the dashboard
const TEMP_DANGER = 50;
const OFFLINE_AFTER_MS = 60000;   // 1 minute
const SHOW_LAST_KNOWN_FOR_MS = 15 * 60000;

import { t, applyStatic, initLangSelect } from "./i18n.js";
applyStatic(); initLangSelect();

const $ = (id) => document.getElementById(id);
const normalize = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let matched = false;          // the search matched a registered mine
let warningActive = false;    // any warning is active right now

function updateButton() {
    const btn = $("deviceBtn");
    btn.hidden = !(matched || warningActive);
    btn.classList.toggle("alert", warningActive);
    document.body.dataset.state = warningActive ? "danger" : "ok";
}

function runSearch() {
    const raw = $("searchInput").value;
    const q = normalize(raw);
    const box = $("result");
    matched = false;
    box.hidden = true;
    if (q) {
        const hit = Object.entries(REGISTERED).find(([key]) => key.includes(q));
        if (hit) {
            matched = true;
            $("deviceBtn").textContent = hit[1].id;
        } else {
            box.hidden = false;
            box.className = "result bad";
            box.innerHTML = `<div class="result-head"><span>❌</span><div><strong>${esc(t("s.notreg"))}</strong><small>${esc(t("s.notfound", { q: raw.trim() }))}</small></div></div>`;
        }
    }
    updateButton();
}
$("searchInput").addEventListener("input", runSearch);
$("searchForm").addEventListener("submit", (e) => { e.preventDefault(); runSearch(); });

let serverOffset = 0;
const offsetReady = Promise.race([
    get(ref(database, ".info/serverTimeOffset")).then((s) => { serverOffset = Number(s.val()) || 0; }),
    new Promise((r) => setTimeout(r, 3000))
]).catch(() => { /* keep 0 */ });

let lastData = null, lastMs = 0;

function render() {
    if (!lastData) { warningActive = false; updateButton(); return; }
    const age = Date.now() - lastMs;
    const temp = Number(lastData.temperature);
    const anyWarning = lastData.gasWarning === true || lastData.accelWarning === true || temp >= TEMP_WARN;
    warningActive = anyWarning && (lastMs === 0 || age <= SHOW_LAST_KNOWN_FOR_MS);
    updateButton();
}

onValue(ref(database, "sensors"), async (snap) => {
    const d = snap.val();
    if (!d) return;
    await offsetReady;
    let ms = Number(d.lastUpdate);
    if (ms > 0 && ms < 1e11) ms *= 1000;
    lastMs = ms > 0 ? ms - serverOffset : 0;
    lastData = d;
    render();
}, (err) => console.error("Firebase error:", err));

setInterval(render, 1000);   // lets an old warning drop off after 15 min of silence
