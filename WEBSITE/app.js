import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";
import { getDatabase, ref, onValue, get } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-database.js";
import { t, tv, lang, locale, applyStatic, initLangSelect } from "./i18n.js";

applyStatic();        // fixed texts of the page in the chosen language
initLangSelect();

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
const sensorsRef = ref(database, "sensors");

let serverOffset = 0;
const serverOffsetReady = Promise.race([
    get(ref(database, ".info/serverTimeOffset")).then((s) => { serverOffset = Number(s.val()) || 0; }),
    new Promise((r) => setTimeout(r, 3000))
]).catch(() => { /* keep 0 */ });

const GAS_MAX = 4095;        // ESP32 12-bit ADC max
const TEMP_MAX = 60;         // gauge full scale (°C)
const TEMP_WARN = 40, TEMP_DANGER = 50;
const HUM_LOW = 20, HUM_HIGH = 85;
const MAX_POINTS = 120;      // points kept on charts (120 x 5 s = about 10 minutes)
const HISTORY_MS = 10 * 60000; // how far back to load when the page opens
const OFFLINE_AFTER_MS = 60000;   // no new data for 1 minute -> system shows OFFLINE
const CIRC = 326.7;          // 2 * PI * 52

const $ = (id) => document.getElementById(id);
const LOC = locale;       // date / time format of the chosen language
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

let lastUpdateTime = 0;
let prevOnline = null, prevGas = null, prevSlide = null;

setInterval(() => { $("clock").textContent = new Date().toLocaleTimeString(LOC); }, 1000);

$("themeBtn").onclick = () => {
    const root = document.documentElement;
    const light = root.dataset.theme === "dark";
    root.dataset.theme = light ? "light" : "dark";
    $("themeBtn").textContent = light ? "☀️" : "🌙";
    restyleCharts();
};

let soundOn = true, audioCtx = null, alarmTimer = null;
$("soundBtn").textContent = "🔊";
const soundTitle = () => { $("soundBtn").title = t(soundOn ? "sound.on" : "sound.off"); };
soundTitle();

function unlockAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
}
["pointerdown", "keydown", "touchstart"].forEach((ev) =>
    window.addEventListener(ev, unlockAudio, { once: false, passive: true })
);

$("soundBtn").onclick = () => {
    soundOn = !soundOn;
    $("soundBtn").textContent = soundOn ? "🔊" : "🔇";
    soundTitle();
    if (soundOn) unlockAudio(); else stopAlarm();
    if (soundOn && document.body.dataset.state === "danger") startAlarm();
};
function beep() {
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") audioCtx.resume();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = "square"; o.frequency.value = 880; g.gain.value = 0.08;
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + 0.25);
}
function startAlarm() { if (soundOn && !alarmTimer) alarmTimer = setInterval(beep, 700); }
function stopAlarm() { clearInterval(alarmTimer); alarmTimer = null; }

function logEvent(text, level = "ok", when = Date.now(), atEnd = false) {
    const list = $("eventLog");
    list.querySelector(".muted")?.remove();
    const li = document.createElement("li");
    li.className = level;
    const d = new Date(when);
    const old = Date.now() - when > 12 * 3600000;            // older than half a day: show the date too
    li.innerHTML = `<time>${old ? d.toLocaleDateString(LOC, { day: "numeric", month: "short" }) + " " : ""}${d.toLocaleTimeString(LOC)}</time><span>${text}</span>`;
    atEnd ? list.append(li) : list.prepend(li);
    while (list.children.length > 40) list.lastChild.remove();
}
$("clearLog").onclick = () => { $("eventLog").innerHTML = `<li class="muted">${t("log.none")}</li>`; };

function setGauge(barId, pct, level) {
    const bar = $(barId);
    pct = Math.max(0, Math.min(1, pct));
    bar.style.strokeDashoffset = CIRC * (1 - pct);
    bar.classList.remove("warn", "danger");
    if (level !== "ok") bar.classList.add(level);
}
function setGasColor(gas, warn) {
    const pct = Math.max(0, Math.min(1, gas / GAS_MAX));
    const stops = [[59, 130, 246], [53, 224, 127], [255, 210, 63], [255, 146, 43], [255, 77, 94]];
    const pos = pct * (stops.length - 1);
    const i = Math.min(Math.floor(pos), stops.length - 2);
    const f = pos - i;
    let rgb = stops[i].map((c, k) => Math.round(c + (stops[i + 1][k] - c) * f));
    if (warn) rgb = stops[4];                       // harmful gas flagged by the device -> solid red
    const color = `rgb(${rgb.join(",")})`;
    const ring = $("gasRing");
    ring.classList.toggle("alert", !!warn);
    ring.style.setProperty("--p", (Math.max(pct, warn ? 1 : 0) * 360) + "deg");
    ring.style.setProperty("--cc", color);
    ring.style.setProperty("--glow", `rgba(${rgb.join(",")}, 0.7)`);
    const val = $("gas");
    val.style.color = color;
    val.style.transition = "color 0.6s";
}

function setHumidityColor(hum) {
    const pct = Math.max(0, Math.min(1, hum / 100));
    const stops = [[255, 77, 94], [255, 146, 43], [255, 210, 63], [53, 224, 127], [59, 130, 246]];
    const pos = pct * (stops.length - 1);
    const i = Math.min(Math.floor(pos), stops.length - 2);
    const f = pos - i;
    const rgb = stops[i].map((c, k) => Math.round(c + (stops[i + 1][k] - c) * f));
    const color = `rgb(${rgb.join(",")})`;
    const ring = $("humRing");
    ring.style.setProperty("--p", (pct * 360) + "deg");
    ring.style.setProperty("--cc", color);
    ring.style.setProperty("--glow", `rgba(${rgb.join(",")}, 0.7)`);
    const val = $("humidity");
    val.style.color = color;
    val.style.transition = "color 0.6s";
}

function setThermo(temp) {
    const pct = Math.max(0, Math.min(1, temp / TEMP_MAX));
    const stops = [[59, 130, 246], [53, 224, 127], [255, 210, 63], [255, 146, 43], [255, 77, 94]];
    const pos = pct * (stops.length - 1);
    const i = Math.min(Math.floor(pos), stops.length - 2);
    const f = pos - i;
    const rgb = stops[i].map((c, k) => Math.round(c + (stops[i + 1][k] - c) * f));
    const color = `rgb(${rgb.join(",")})`;
    document.querySelector(".thermo").style.setProperty("--tc", color);
    $("thermoFill").style.height = (pct * 100) + "%";
    $("thermoWord").textContent =
        pct < 0.25 ? t("thermo.cold") : pct < 0.5 ? t("thermo.cool") : pct < 0.7 ? t("thermo.warm") : pct < 0.85 ? t("thermo.hot") : t("thermo.extreme");
}

function setTag(id, text, level) {
    const t = $(id);
    t.textContent = text;
    t.classList.remove("warn", "danger");
    if (level !== "ok") t.classList.add(level);
}

const stats = { temp: [], hum: [], gas: [] };
function pushStat(key, val, prefix, decimals) {
    const a = stats[key];
    a.push(val);
    if (a.length > 500) a.shift();
    $(prefix + "Min").textContent = Math.min(...a).toFixed(decimals);
    $(prefix + "Max").textContent = Math.max(...a).toFixed(decimals);
    $(prefix + "Avg").textContent = (a.reduce((s, v) => s + v, 0) / a.length).toFixed(decimals);
}

Chart.defaults.font.family = '"Segoe UI", system-ui, sans-serif';
Chart.defaults.animation = false;          // the charts are moved by the smooth-chart loop below, frame by frame

const CHART_WINDOW_MS = 5 * 60000;   // how much time the charts show (the graph glides along this window)
const SERIES_CAP = 400;              // readings kept per line

const fmtClock = (v) => new Date(v).toLocaleTimeString(LOC, { hour: "2-digit", minute: "2-digit" });

function mkDataset(label, color, yAxisID) {
    return {
        label, data: [], borderColor: color, backgroundColor: color + "22",
        borderWidth: 2.5, cubicInterpolationMode: "monotone", pointRadius: 0, pointHoverRadius: 5, fill: true, yAxisID,
        parsing: false, normalized: true, spanGaps: false
    };
}
function baseOptions(extraScales = {}) {
    return {
        responsive: true, maintainAspectRatio: false, animation: false,
        interaction: { mode: "nearest", axis: "x", intersect: false },
        plugins: {
            legend: { labels: { usePointStyle: true, boxWidth: 8 } },
            tooltip: { callbacks: { title: (items) => (items.length ? new Date(items[0].parsed.x).toLocaleTimeString(LOC) : "") } }
        },
        scales: {
            x: {
                type: "linear", grid: { display: false },
                ticks: { maxRotation: 0, callback: (v) => fmtClock(v) },
                afterBuildTicks: (scale) => {
                    const step = 60000, ticks = [];
                    for (let v = Math.ceil(scale.min / step) * step; v <= scale.max; v += step) ticks.push({ value: v });
                    scale.ticks = ticks;
                }
            },
            y: { grid: {} },
            ...extraScales
        }
    };
}

const envChart = new Chart($("envChart"), {
    type: "line",
    data: { datasets: [mkDataset(t("legend.temp"), "#ff7a59", "y"), mkDataset(t("legend.hum"), "#38bdf8", "y1")] },
    options: baseOptions({ y1: { position: "right", grid: { drawOnChartArea: false } } })
});

const gasChart = new Chart($("gasChart"), {
    type: "line",
    data: { datasets: [mkDataset(t("legend.gas"), "#f5c542", "y")] },
    options: baseOptions()
});

const accelChart = new Chart($("accelChart"), {
    type: "line",
    data: { datasets: [mkDataset("X", "#38bdf8", "y"), mkDataset("Y", "#a78bfa", "y"), mkDataset("Z", "#f472b6", "y")] },
    options: baseOptions()
});
accelChart.data.datasets.forEach((d) => (d.fill = false));

const allCharts = [envChart, gasChart, accelChart];

function restyleCharts() {
    const text = css("--muted"), grid = css("--border");
    allCharts.forEach((c) => {
        c.options.plugins.legend.labels.color = text;
        Object.values(c.options.scales).forEach((s) => {
            s.ticks = { ...(s.ticks || {}), color: text };
            s.grid = { ...(s.grid || {}), color: grid };
        });
        c.update("none");
    });
}
restyleCharts();

const chartSeries = new Map(allCharts.map((c) => [c, c.data.datasets.map(() => [])]));

function addReading(chart, t, values) {
    const s = chartSeries.get(chart);
    values.forEach((v, i) => {
        const a = s[i];
        if (a.length && t <= a[a.length - 1].t) return;          // same / older reading - ignore
        a.push({ t, v });
        if (a.length > SERIES_CAP) a.shift();
    });
}
function seedSeries(chart, rows, fields) {
    const s = chartSeries.get(chart);
    fields.forEach((f, i) => {
        const older = rows
            .map((r) => ({ t: r.t, v: Number(r[f] || 0) }))
            .filter((p) => !s[i].length || p.t < s[i][0].t);
        s[i] = older.concat(s[i]).slice(-SERIES_CAP);
    });
}

let intervalEma = 5000, lastLiveT = 0;
function noteInterval(t) {
    if (lastLiveT) { const d = t - lastLiveT; if (d > 300 && d < 30000) intervalEma = intervalEma * 0.7 + d * 0.3; }
    lastLiveT = t;
}
function seedInterval(rows) {
    const d = [];
    for (let i = Math.max(1, rows.length - 20); i < rows.length; i++) {
        const x = rows[i].t - rows[i - 1].t;
        if (x > 300 && x < 30000) d.push(x);
    }
    if (d.length) { d.sort((a, b) => a - b); intervalEma = d[Math.floor(d.length / 2)]; }
}
const targetDelay = () => Math.min(25000, Math.max(2500, intervalEma * 1.25 + 1500));

const MIN_SPAN = new Map([[envChart, { y: 4, y1: 10 }], [gasChart, { y: 100 }], [accelChart, { y: 0.4 }]]);
const AXIS_LIMITS = new Map([[envChart, { y1: [0, 100] }], [gasChart, { y: [0, null] }]]);
const yState = new Map();

function drawChart(chart, clock) {
    const xmax = clock, xmin = clock - CHART_WINDOW_MS;
    const series = chartSeries.get(chart);
    const ext = {};
    chart.data.datasets.forEach((ds, i) => {
        const arr = series[i];
        let start = arr.findIndex((p) => p.t >= xmin);
        start = Math.max(0, (start === -1 ? arr.length : start) - 1);      // one point before the edge so the line reaches it
        const out = [];
        let prev = null, reached = false;
        for (let k = start; k < arr.length; k++) {
            const p = arr[k];
            if (p.t > xmax) {
                if (prev) {
                    const f = (xmax - prev.t) / (p.t - prev.t);
                    out.push({ x: xmax, y: prev.v + (p.v - prev.v) * f });
                } else out.push({ x: xmax, y: p.v });
                reached = true;
                break;
            }
            out.push({ x: p.t, y: p.v });
            prev = p;
        }
        if (!reached && prev && xmax > prev.t) out.push({ x: xmax, y: prev.v });
        if (out.length && out[0].x > xmin) out.unshift({ x: xmin, y: out[0].y });
        ds.data = out;

        const axis = ds.yAxisID || "y";
        out.forEach((pt) => {
            if (!Number.isFinite(pt.y)) return;
            const e = ext[axis] || (ext[axis] = { min: Infinity, max: -Infinity });
            e.min = Math.min(e.min, pt.y); e.max = Math.max(e.max, pt.y);
        });
    });

    const st = yState.get(chart) || {};
    yState.set(chart, st);
    Object.entries(ext).forEach(([axis, e]) => {
        const minSpan = (MIN_SPAN.get(chart) || {})[axis] || 1;
        const span = Math.max(e.max - e.min, minSpan), mid = (e.max + e.min) / 2, pad = span * 0.15;
        const tgt = { min: mid - span / 2 - pad, max: mid + span / 2 + pad };
        const lim = (AXIS_LIMITS.get(chart) || {})[axis];
        if (lim) {
            if (lim[0] !== null) tgt.min = Math.max(lim[0], tgt.min);
            if (lim[1] !== null) tgt.max = Math.min(lim[1], tgt.max);
        }
        const cur = st[axis];
        if (!cur) st[axis] = tgt;
        else { cur.min += (tgt.min - cur.min) * 0.08; cur.max += (tgt.max - cur.max) * 0.08; }
        chart.options.scales[axis].min = st[axis].min;
        chart.options.scales[axis].max = st[axis].max;
    });
    chart.options.scales.x.min = xmin;
    chart.options.scales.x.max = xmax;
    chart.update("none");
}

let chartClock = null, delayUsed = 6500, lastFrameTs = 0;
const chartOnline = () => lastUpdateTime !== 0 && Date.now() - lastUpdateTime <= OFFLINE_AFTER_MS;

function chartFrame(ts) {
    requestAnimationFrame(chartFrame);
    if (ts - lastFrameTs < 33) return;                     // about 30 frames per second is plenty
    lastFrameTs = ts;
    delayUsed += (targetDelay() - delayUsed) * 0.01;       // changes of the delay are eased in, never a jump
    if (chartOnline()) {
        chartClock = Math.max(chartClock ?? 0, Date.now() - delayUsed);   // moves forward with time
    } else if (chartClock === null) {
        let newest = 0;                                    // page opened while offline: rest at the newest stored reading
        chartSeries.forEach((s) => s.forEach((a) => { if (a.length) newest = Math.max(newest, a[a.length - 1].t); }));
        if (!newest) return;
        chartClock = newest;
    }
    if (chartClock !== null) allCharts.forEach((c) => drawChart(c, chartClock));
}
requestAnimationFrame(chartFrame);

function loadNum(key, fallback) { try { const v = Number(localStorage.getItem(key)); return v > 0 ? v : fallback; } catch { return fallback; } }
function saveNum(key, v) { try { localStorage.setItem(key, String(v)); } catch { /* storage blocked - ignore */ } }
const recent = (() => { try { return JSON.parse(localStorage.getItem("msm_recent")) || {}; } catch { return {}; } })();
function trackEvent(kind, active) {
    const r = recent[kind] || (recent[kind] = { start: null, end: null, active: false });
    if (active && !r.active) {
        r.active = true;
        r.start = (r.start && r.end && Date.now() - r.end < 30000) ? r.start : Date.now();
        r.end = null;
    }
    else if (!active && r.active) { r.active = false; r.end = Date.now(); }
    else return;
    try { localStorage.setItem("msm_recent", JSON.stringify(recent)); } catch { /* ignore */ }
}
let GAS_LIMIT = loadNum("msm_gas_limit", 2000);          // raw gas value where YOUR sensor becomes harmful - set this to your device's warning threshold
const TEMP_NEAR = 35;            // "getting close to heat stress" starts here (harmful at TEMP_WARN)
const HUM_NEAR_LOW = 30;         // air getting too dry below this (harmful below HUM_LOW)
const HUM_NEAR_HIGH = 70;        // air getting too damp above this (harmful above HUM_HIGH)
const GAS_NEAR_RATIO = 0.7;      // gas is "close" once it reaches 70% of GAS_LIMIT
const GROUND_NEAR = 0.08;        // g-change between readings that counts as noticeable vibration
const TREND_LOOKAHEAD_MIN = 30;  // warn if a value will reach its limit within this many minutes

const hist = { temp: [], hum: [], gas: [], tilt: [] };
function tiltDeg(ax, ay, az) { return (Math.atan2(Math.hypot(ax, ay), Math.abs(az)) * 180) / Math.PI; }
let prevVec = null, jitter = 0, prevAdviceKey = null;
const variantFor = {};

function pick(key, options) {
    if (!(key in variantFor)) variantFor[key] = Math.floor(Math.random() * options.length);
    return options[variantFor[key] % options.length];
}

function pushHist(key, v) {
    const a = hist[key];
    a.push({ t: Date.now(), v });
    if (a.length > 60) a.shift();
}

function trendPerMin(arr) {
    const end = arr.length ? arr[arr.length - 1].t : Date.now();
    const pts = arr.filter((p) => end - p.t <= 5 * 60000).slice(-12);
    if (pts.length < 4) return 0;
    const t0 = pts[0].t;
    if ((pts[pts.length - 1].t - t0) / 60000 < 0.3) return 0;
    let sx = 0, sy = 0, sxy = 0, sxx = 0;
    for (const p of pts) { const x = (p.t - t0) / 60000; sx += x; sy += p.v; sxy += x * p.v; sxx += x * x; }
    const n = pts.length, d = n * sxx - sx * sx;
    return d ? (n * sxy - sx * sy) / d : 0;
}

function etaMin(value, limit, rate) {
    return rate > 0 && value < limit ? (limit - value) / rate : Infinity;
}

function buildAdvice({ temp, hum, gas, gasWarn, slide }) {
    const tips = [];
    const add = (level, icon, key, options) => tips.push({ level, icon, key, text: pick(key, options) });
    const t_ = temp.toFixed(1), h = hum.toFixed(0);

    const RECENT_MS = HISTORY_MS;   // same 10-minute window for everybody, so every visitor sees the same warnings
    if (!gasWarn && recent.gas && recent.gas.end && Date.now() - recent.gas.end < RECENT_MS) {
        add("warn", "🕒", "gas-recent", tv("a.gasrecent", { m: ago(Date.now() - recent.gas.end) }));
    }
    if (!slide && recent.slide && recent.slide.end && Date.now() - recent.slide.end < RECENT_MS) {
        add("warn", "🕒", "slide-recent", tv("a.sliderecent", { m: ago(Date.now() - recent.slide.end) }));
    }

    if (slide) add("danger", "🚨", "slide", tv("a.slide"));
    if (gasWarn) add("danger", "☣️", "gas", tv("a.gas", { g: gas }));
    if (temp >= TEMP_DANGER) add("danger", "🔥", "temp-crit", tv("a.tempcrit", { t: t_ }));

    else if (temp >= TEMP_WARN) add("warn", "🌡️", "temp-high", tv("a.temphigh", { t: t_, lim: TEMP_WARN }));
    else if (temp >= TEMP_NEAR) add("warn", "🌡️", "temp-near", tv("a.tempnear", { t: t_, lim: TEMP_WARN, gap: (TEMP_WARN - temp).toFixed(1) }));

    if (hum > HUM_HIGH) add("warn", "💧", "hum-high", tv("a.humhigh", { h }));
    else if (hum > HUM_NEAR_HIGH) add("warn", "💧", "hum-near-high", tv("a.humnearhigh", { h, lim: HUM_HIGH, gap: (HUM_HIGH - hum).toFixed(0) }));
    else if (hum < HUM_LOW) add("warn", "💧", "hum-low", tv("a.humlow", { h }));
    else if (hum < HUM_NEAR_LOW) add("warn", "💧", "hum-near-low", tv("a.humnearlow", { h, lim: HUM_LOW }));

    if (!gasWarn && gas >= GAS_NEAR_RATIO * GAS_LIMIT) add("warn", "☣️", "gas-near", tv("a.gasnear", { g: gas, pct: Math.round((gas / GAS_LIMIT) * 100) }));

    if (!slide && jitter > GROUND_NEAR) add("warn", "📐", "ground", tv("a.ground"));

    const trends = [
        ["temp", temp, TEMP_WARN, 0.2, (m) => t("a.trend.temp", { rate: trendPerMin(hist.temp).toFixed(1), lim: TEMP_WARN, m })],
        ["hum", hum, HUM_HIGH, 0.5, (m) => t("a.trend.hum", { rate: trendPerMin(hist.hum).toFixed(1), lim: HUM_HIGH, m })],
        ["gas", gas, GAS_LIMIT, GAS_LIMIT * 0.01, (m) => t("a.trend.gas", { m })]
    ];
    for (const [key, value, limit, minRate, say] of trends) {
        const rate = trendPerMin(hist[key]);
        const eta = etaMin(value, limit, rate);
        if (rate >= minRate && eta <= TREND_LOOKAHEAD_MIN && !tips.some((x) => x.key.startsWith(key))) {
            tips.push({ level: "warn", icon: "📈", key: key + "-trend", text: say(Math.max(1, Math.round(eta))) });
        }
    }

    const rank = { danger: 0, warn: 1 };
    tips.sort((a, b) => rank[a.level] - rank[b.level]);

    const fine = [];
    if (temp < TEMP_NEAR) fine.push({ level: "ok", icon: "🌡️", text: t("fine.temp", { t: t_ }) });
    if (hum >= HUM_NEAR_LOW && hum <= HUM_NEAR_HIGH) fine.push({ level: "ok", icon: "💧", text: t("fine.hum", { h }) });
    if (!gasWarn && gas < GAS_NEAR_RATIO * GAS_LIMIT) fine.push({ level: "ok", icon: "🍃", text: t("fine.air") });
    if (!slide && jitter <= GROUND_NEAR) fine.push({ level: "ok", icon: "⛰️", text: t("fine.ground") });

    const top = tips[0];
    const state = !top ? "ok" : top.level === "danger" ? "danger" : "warn";
    let title = t("title.safe"), icon = "🛡️";
    if (top) {
        icon = top.icon;
        const tk = { slide: "title.slide", gas: "title.gas", "temp-crit": "title.tempcrit", "gas-recent": "title.gasrecent", "slide-recent": "title.sliderecent" }[top.key]
            || (["temp-high", "hum-high", "hum-low"].includes(top.key) ? "title.check" : "title.near");
        title = t(tk);
    }
    const headline = top ? top.text : pick("ok", tv("a.ok", { t: t_, h }));

    return {
        state, title, icon, headline,
        topKey: top ? top.key : "ok",
        chips: [...tips.slice(1), ...fine].slice(0, 4)
    };
}

let typeTimer = null, typedTarget = "";
function typeText(el, text) {
    if (text === typedTarget) return;
    typedTarget = text;
    clearInterval(typeTimer);
    let i = 0;
    el.textContent = "";
    typeTimer = setInterval(() => {
        i += 2;
        el.textContent = text.slice(0, i);
        if (i >= text.length) clearInterval(typeTimer);
    }, 16);
}

function renderInsights(chips) {
    $("aiInsights").innerHTML = chips
        .map((c) => `<li class="${c.level}"><span>${c.icon}</span>${c.text}</li>`)
        .join("");
}

let latest = null, advisorSensor = null;

function ago(ms) {
    const m = Math.round(ms / 60000);
    if (m < 1) return t("ago.less");
    if (m < 60) return t("ago.min", { m });
    return t("ago.hmin", { h: Math.floor(m / 60), m: m % 60 });
}
function trendLine(key, unit, steady, digits) {
    if (hist[key].length < 4) return t("trend.learning");
    const r = trendPerMin(hist[key]);
    if (Math.abs(r) < steady) return t("trend.steady");
    return t(r > 0 ? "trend.rising" : "trend.falling", { v: Math.abs(r).toFixed(digits), u: unit });
}
function sessionRange(key, unit, digits) {
    const a = stats[key];
    return a.length ? `${Math.min(...a).toFixed(digits)} – ${Math.max(...a).toFixed(digits)}${unit}` : "--";
}
const todoList = (pairs, vars) => pairs.map(([i, k]) => [i, t(k, vars)]);

function tempAdvice(d) {
    const tm = d.temp, ts = tm.toFixed(1);
    const gap = tm < TEMP_WARN
        ? t("f.heatgap.below", { d: (TEMP_WARN - tm).toFixed(1), lim: TEMP_WARN })
        : t("f.heatgap.above", { d: (tm - TEMP_WARN).toFixed(1), lim: TEMP_WARN });
    const make = (level, p, pairs, vars = { t: ts }) =>
        ({ level, word: t(p + ".word"), hl: t(p + ".hl"), head: t(p + ".head", vars), todo: todoList(pairs, vars) });
    let o;
    if (tm >= TEMP_DANGER) o = make("danger", "t.crit", [["🛑", "t.crit.1"], ["💧", "t.crit.2"], ["🧊", "t.crit.3"], ["🚑", "t.crit.4"]]);
    else if (tm >= TEMP_WARN) o = make("warn", "t.high", [["💧", "t.high.1"], ["🌬️", "t.high.2"], ["👥", "t.high.3"], ["🧥", "t.high.4"]]);
    else if (tm >= TEMP_NEAR) o = make("warn", "t.near", [["💧", "t.near.1"], ["🧥", "t.near.2"], ["🌬️", "t.near.3"], ["🤒", "t.near.4"]], { t: ts, gap: (TEMP_WARN - tm).toFixed(1) });
    else if (tm >= 28) o = make("ok", "t.warm", [["💧", "t.warm.1"], ["👕", "t.warm.2"]]);
    else if (tm >= 18) o = make("ok", "t.ok", [["✅", "t.ok.1"], ["💧", "t.ok.2"]]);
    else if (tm >= 10) o = make("ok", "t.cool", [["🧥", "t.cool.1"], ["🤸", "t.cool.2"]]);
    else o = make(tm < 5 ? "warn" : "ok", "t.cold", [["🧥", "t.cold.1"], ["🧤", "t.cold.2"], ["☕", "t.cold.3"]]);
    if (d.hum > HUM_NEAR_HIGH && tm >= 28) o.todo.push(["🥵", t("t.humid.extra")]);
    return { icon: "🌡️", title: t("adv.temp.title"), ...o, facts: [
        [t("f.now"), `${ts}°C`], [t("f.highlow"), o.hl], [t("f.heatlimit"), gap],
        [t("f.trend"), trendLine("temp", "°C", 0.1, 1)], [t("f.range"), sessionRange("temp", "°C", 1)]] };
}

function humAdvice(d) {
    const hv = d.hum, hs = hv.toFixed(0);
    const gap = hv > HUM_HIGH ? t("f.limitgap.high", { d: (hv - HUM_HIGH).toFixed(0), lim: HUM_HIGH })
        : hv < HUM_LOW ? t("f.limitgap.low", { d: (HUM_LOW - hv).toFixed(0), lim: HUM_LOW })
        : t("f.limitgap.range", { lo: HUM_LOW, hi: HUM_HIGH });
    const make = (level, p, pairs, vars = { h: hs }) =>
        ({ level, word: t(p + ".word"), hl: t(p + ".hl"), surf: t(p + ".surf"), head: t(p + ".head", vars), todo: todoList(pairs, vars) });
    let o;
    if (hv > HUM_HIGH) o = make("warn", "h.vhigh", [["🥾", "h.vhigh.1"], ["🪜", "h.vhigh.2"], ["🌬️", "h.vhigh.3"], ["🔌", "h.vhigh.4"]]);
    else if (hv > HUM_NEAR_HIGH) o = make("warn", "h.high", [["🥾", "h.high.1"], ["💧", "h.high.2"], ["🌬️", "h.high.3"]], { h: hs, gap: (HUM_HIGH - hv).toFixed(0) });
    else if (hv >= HUM_NEAR_LOW) o = make("ok", "h.ok", [["✅", "h.ok.1"]]);
    else if (hv >= HUM_LOW) o = make("warn", "h.dry", [["😷", "h.dry.1"], ["💧", "h.dry.2"], ["💦", "h.dry.3"]], { h: hs, lim: HUM_LOW });
    else o = make("warn", "h.vdry", [["😷", "h.vdry.1"], ["💧", "h.vdry.2"], ["💦", "h.vdry.3"], ["👁️", "h.vdry.4"]]);
    return { icon: "💧", title: t("adv.hum.title"), ...o, facts: [
        [t("f.now"), `${hs}%`], [t("f.highlow"), o.hl], [t("f.feels"), o.surf],
        [t("f.limit"), gap], [t("f.trend"), trendLine("hum", "%", 0.3, 1)]] };
}

function gasAdvice(d) {
    const g = d.gas, pct = Math.round((g / GAS_LIMIT) * 100), rc = recent.gas || {};
    const sinceEnd = rc.end ? Date.now() - rc.end : null;
    const sinceStart = rc.start ? Date.now() - rc.start : null;
    const make = (level, p, pairs, vars) =>
        ({ level, word: t(p + ".word"), hl: t(p + ".hl"), head: t(p + ".head", vars), todo: todoList(pairs) });
    let o;
    if (d.gasWarn) o = make("danger", "g.leak", [["🏃", "g.leak.1"], ["🔥", "g.leak.2"], ["🌬️", "g.leak.3"], ["😷", "g.leak.4"], ["📣", "g.leak.5"]],
        { g, on: rc.active && sinceStart !== null ? t("g.leak.on", { ago: ago(sinceStart) }) : "" });
    else if (sinceEnd !== null && sinceEnd < HISTORY_MS) o = make("warn", "g.rec", [["🌬️", "g.rec.1"], ["🔎", "g.rec.2"], ["🤕", "g.rec.3"], ["📝", "g.rec.4"]], { ago: ago(sinceEnd), g });
    else if (g >= GAS_NEAR_RATIO * GAS_LIMIT) o = make("warn", "g.near", [["🌬️", "g.near.1"], ["🧭", "g.near.2"], ["🤕", "g.near.3"], ["👀", "g.near.4"]], { g, pct, left: Math.max(0, GAS_LIMIT - g) });
    else o = make("ok", "g.ok", [["✅", "g.ok.1"], ["🌬️", "g.ok.2"]], { g, pct });
    const lastT = rc.start ? (rc.active ? rc.start : rc.end) : null;
    const last = lastT && Date.now() - lastT < HISTORY_MS ? t("ago.ago", { x: ago(Date.now() - lastT) }) : t("f.none10");
    return { icon: "☣️", title: t("adv.gas.title"), ...o, facts: [
        [t("f.reading"), String(g)], [t("f.highlow"), o.hl], [t("f.harmful"), t("f.gaslimit", { lim: GAS_LIMIT, pct })],
        [t("f.trend"), trendLine("gas", "", GAS_LIMIT * 0.01, 0)], [t("f.lastgas"), last]] };
}

function groundAdvice(d) {
    const tilt = tiltDeg(d.ax, d.ay, d.az), ts = tilt.toFixed(1);
    const rc = recent.slide || {};
    const sinceEnd = rc.end ? Date.now() - rc.end : null;
    const sinceStart = rc.start ? Date.now() - rc.start : null;
    const rate = hist.tilt.length >= 4 ? trendPerMin(hist.tilt) : 0;
    const vib = jitter > GROUND_NEAR;

    let dirLow = t("dir.centre").toLowerCase(), dir = t("dir.centre");
    if (tilt >= 1) {
        const ang = (Math.atan2(d.ay, d.ax) * 180) / Math.PI;         // 0 = right, 90 = up
        dirLow = t("dir." + (((Math.round(ang / 45) % 8) + 8) % 8));
        dir = dirLow[0].toUpperCase() + dirLow.slice(1);
    }

    const make = (level, p, pairs, vars) =>
        ({ level, word: t(p + ".word"), hl: t(p + ".hl"), head: t(p + ".head", vars), todo: todoList(pairs) });
    let o;
    if (d.slide) o = make("danger", "s.slide", [["🏃", "s.slide.1"], ["🛑", "s.slide.2"], ["📣", "s.slide.3"], ["🚫", "s.slide.4"]],
        { ts, on: rc.active && sinceStart !== null ? t("s.slide.on", { ago: ago(sinceStart) }) : "" });
    else if (sinceEnd !== null && sinceEnd < 60 * 60000) o = make("warn", "s.rec", [["🔎", "s.rec.1"], ["🧱", "s.rec.2"], ["👀", "s.rec.3"], ["📝", "s.rec.4"]], { ago: ago(sinceEnd), ts });
    else if (vib) o = make("warn", "s.vib", [["🚜", "s.vib.1"], ["🧱", "s.vib.2"], ["🧭", "s.vib.3"], ["👀", "s.vib.4"]], { j: jitter.toFixed(2) });
    else if (Math.abs(rate) >= 0.5) o = make("warn", "s.shift", [["🧭", "s.shift.1"], ["🔎", "s.shift.2"], ["📣", "s.shift.3"]], { r: Math.abs(rate).toFixed(1), ts });
    else if (tilt >= 25) o = make("warn", "s.steep", [["🔧", "s.steep.1"], ["🔎", "s.steep.2"], ["📝", "s.steep.3"]], { ts });
    else {
        o = make("ok", "s.ok", [["✅", "s.ok.1"], ["👀", "s.ok.2"]], {});
        o.head = tilt < 3 ? t("s.ok.head.flat", { ts }) : t("s.ok.head.lean", { ts, dir: dirLow });
    }

    const last = rc.start ? t("ago.ago", { x: ago(Date.now() - (rc.active ? rc.start : rc.end)) }) : t("f.noneslide");
    return { icon: "🎯", title: t("adv.ground.title"), ...o, facts: [
        [t("f.tiltnow"), `${ts}°`], [t("f.leaning"), dir], [t("f.ground"), o.hl],
        [t("f.tilttrend"), trendLine("tilt", "°", 0.5, 1)],
        [t("f.vibration"), `${t(vib ? "f.vib.yes" : "f.vib.no")} (${jitter.toFixed(2)} g)`],
        [t("f.axes"), `X ${d.ax.toFixed(2)} · Y ${d.ay.toFixed(2)} · Z ${d.az.toFixed(2)}`],
        [t("f.lastslide"), last]] };
}

function renderAdvisor() {
    if (!advisorSensor) return;
    if (!latest) {
        $("advHeadline").textContent = t("adv.wait");
        $("advFacts").innerHTML = ""; $("advTodo").innerHTML = "";
        return;
    }
    const a = { temp: tempAdvice, hum: humAdvice, gas: gasAdvice, ground: groundAdvice }[advisorSensor](latest);
    $("advIcon").textContent = a.icon;
    $("advTitle").textContent = a.title;
    const lv = $("advLevel");
    lv.textContent = a.word;
    lv.className = "tag" + (a.level === "ok" ? "" : " " + a.level);
    $("advHeadline").textContent = a.head;
    $("advFacts").innerHTML = a.facts.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("");
    $("advTodo").innerHTML = a.todo.map(([i, t]) => `<li class="${a.level}"><span>${i}</span>${t}</li>`).join("");
    $("advisor").dataset.level = a.level;
}
function openAdvisor(s) {
    advisorSensor = s;
    $("advisor").hidden = false;
    document.body.style.overflow = "hidden";
    renderAdvisor();
    $("advClose").focus();
}
function closeAdvisor() {
    advisorSensor = null;
    $("advisor").hidden = true;
    document.body.style.overflow = "";
}
document.querySelectorAll("[data-sensor]").forEach((card) => {
    const s = card.dataset.sensor;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", t("tap.aria"));
    card.insertAdjacentHTML("beforeend", `<div class="tap-hint">${t("tap.hint")}</div>`);
    card.addEventListener("click", () => openAdvisor(s));
    card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openAdvisor(s); }
    });
});
$("advisor").addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeAdvisor(); });
window.addEventListener("keydown", (e) => { if (e.key === "Escape" && advisorSensor) closeAdvisor(); });

const DISPLAY_DELAY_MS = 1000;

let lastAdvice = null, lastChipsKey = "", prevTamper = false;
const TAMPER_CODE = 196;     // value of sensors/command that means "possible manipulation"
function applyHero() {
    if (!lastAdvice) return;
    const a = lastAdvice;
    const age = Date.now() - lastUpdateTime;
    const offline = lastUpdateTime !== 0 && age > OFFLINE_AFTER_MS;
    let state = a.state, title = a.title, icon = a.icon, headline = a.headline, chips = a.chips;
    if (offline) {
        state = a.state === "danger" && age < 15 * 60000 ? "danger" : "warn";
        title = t("off.title");
        icon = "📡";
        headline = t("off.head", { ago: ago(age), last: a.headline });
        chips = [{ level: "warn", icon: "📊", text: t("off.chip", { n: hist.temp.length, time: new Date(lastUpdateTime).toLocaleTimeString(LOC) }) }, ...a.chips].slice(0, 4);
    }
    $("heroTitle").textContent = title;
    $("heroIcon").textContent = icon;
    typeText($("aiMessage"), headline);
    const key = JSON.stringify(chips);
    if (key !== lastChipsKey) { renderInsights(chips); lastChipsKey = key; }
    document.body.dataset.state = state;
    state === "danger" && !offline ? startAlarm() : stopAlarm();
}

function showReading(data) {
        const temp = Number(data.temperature || 0);
        const hum = Number(data.humidity || 0);
        const gas = Number(data.gas || 0);
        const ax = Number(data.accelX || 0);
        const ay = Number(data.accelY || 0);
        const az = Number(data.accelZ || 0);

        let readingMs = Number(data.lastUpdate);
        if (readingMs > 0 && readingMs < 1e11) readingMs *= 1000;          // seconds -> milliseconds
        readingMs = readingMs > 0 ? readingMs - serverOffset : 0;
        const stale = readingMs > 0 && Date.now() - readingMs > OFFLINE_AFTER_MS;
        if (readingMs > 0) lastUpdateTime = readingMs;

        $("temperature").textContent = temp.toFixed(1);
        $("humidity").textContent = hum.toFixed(1);
        $("gas").textContent = data.gas ?? "--";
        $("accelX").textContent = ax.toFixed(2);
        $("accelY").textContent = ay.toFixed(2);
        $("accelZ").textContent = az.toFixed(2);

        const tLevel = temp >= TEMP_DANGER ? "danger" : temp >= TEMP_WARN ? "warn" : "ok";
        setThermo(temp);
        setTag("tempTag", t(tLevel === "ok" ? "tag.normal" : tLevel === "warn" ? "tag.high" : "tag.critical"), tLevel);

        const hLevel = hum < HUM_LOW || hum > HUM_HIGH ? "warn" : "ok";
        setGauge("humBar", hum / 100, hLevel);
        setHumidityColor(hum);
        setTag("humTag", t(hLevel === "ok" ? "tag.normal" : "tag.outofrange"), hLevel);

        const gasWarn = data.gasWarning === true;
        setGauge("gasBar", gas / GAS_MAX, gasWarn ? "danger" : "ok");
        setGasColor(gas, gasWarn);
        setTag("gasStatus", t(gasWarn ? "tag.harmfulgas" : "tag.normal"), gasWarn ? "danger" : "ok");

        const gasSafety = $("gasSafety");
        gasSafety.className = gasWarn ? "chip warning" : "chip safe";
        gasSafety.textContent = t(gasWarn ? "chip.gas.warn" : "chip.gas.safe");

        const slide = data.accelWarning === true;
        const ls = $("landslideSafety");
        ls.className = slide ? "chip warning" : "chip safe";
        ls.textContent = t(slide ? "chip.slide.warn" : "chip.slide.safe");

        const lst = $("landslideStatus");
        lst.className = slide ? "ground-status warning" : "ground-status safe";
        lst.textContent = t(slide ? "ground.warn" : "ground.safe");

        const clamp = (v) => Math.max(-1, Math.min(1, v));
        $("bubble").style.transform = `translate(${clamp(ax) * 80}px, ${clamp(-ay) * 80}px)`;

        if (!stale) {
            pushHist("temp", temp); pushHist("hum", hum); pushHist("gas", gas); pushHist("tilt", tiltDeg(ax, ay, az));
            if (prevVec) jitter = jitter * 0.7 + Math.hypot(ax - prevVec[0], ay - prevVec[1], az - prevVec[2]) * 0.3;
            prevVec = [ax, ay, az];

            trackEvent("gas", gasWarn);
            trackEvent("slide", slide);
            if (gasWarn && prevGas === false && gas > 0) { GAS_LIMIT = gas; saveNum("msm_gas_limit", gas); }
        }
        latest = { temp, hum, gas, gasWarn, slide, ax, ay, az };

        const advice = buildAdvice({ temp, hum, gas, gasWarn, slide });

        const warningNow = gasWarn || slide || temp >= TEMP_WARN;
        const tamper = Number(data.command) === TAMPER_CODE && warningNow;
        if (tamper) {
            const names = [];
            if (gasWarn) names.push(t("n.gas"));
            if (slide) names.push(t("n.slide"));
            if (temp >= TEMP_DANGER) names.push(t("n.heatx"));
            else if (temp >= TEMP_WARN) names.push(t("n.heat"));
            const what = names.join(t("n.and"));
            const onlyThis = names.length === 1 && hum >= HUM_LOW && hum <= HUM_HIGH;
            const many = names.length > 1;
            advice.title = t(many ? "tamper.title.many" : "tamper.title.one", { what: what.toUpperCase() });
            advice.icon = "🕵️";
            advice.headline = t(many ? "tamper.head.many" : "tamper.head.one", { what })
                + t(onlyThis ? "tamper.safe" : "tamper.other");
            advice.chips = [{ level: "danger", icon: "🕵️", text: t(many ? "tamper.chip.many" : "tamper.chip.one", { code: TAMPER_CODE, what }) }, ...advice.chips].slice(0, 4);
        }
        if (!stale) {
            if (tamper && !prevTamper) logEvent(t("tamper.log", { code: TAMPER_CODE }), "danger");
            prevTamper = tamper;
        }
        lastAdvice = advice;
        renderAdvisor();
        if (advice.topKey !== prevAdviceKey) {
            if (advice.state === "warn" && !stale) logEvent(t("log.ai", { text: advice.headline }), "warn");
            prevAdviceKey = advice.topKey;
        }
        applyHero();

        if (prevGas !== null && prevGas !== gasWarn)
            logEvent(t(gasWarn ? "log.gasOn" : "log.gasOff"), gasWarn ? "danger" : "ok");
        if (prevSlide !== null && prevSlide !== slide)
            logEvent(t(slide ? "log.slideOn" : "log.slideOff"), slide ? "danger" : "ok");
        prevGas = gasWarn; prevSlide = slide;

        if (readingMs > 0) $("lastUpdate").textContent = new Date(readingMs).toLocaleString(LOC);

        if (stale) return;      // offline: the stored history already fills the charts - don't add the old reading again
        if (firstLiveT === null) firstLiveT = Date.now();
        const pointT = readingMs > 0 ? readingMs : Date.now();
        noteInterval(pointT);
        addReading(envChart, pointT, [temp, hum]);
        addReading(gasChart, pointT, [gas]);
        addReading(accelChart, pointT, [ax, ay, az]);      // the smooth-chart loop draws them

        pushStat("temp", temp, "temp", 1);
        pushStat("hum", hum, "hum", 1);
        pushStat("gas", gas, "gas", 0);
}

onValue(
    sensorsRef,
    (snapshot) => {
        const data = snapshot.val();
        if (!data) { console.log("No sensor data found."); return; }
        setTimeout(async () => { await serverOffsetReady; showReading(data); }, DISPLAY_DELAY_MS);   // show the reading 1 second after it arrived
    },
    (error) => {
        console.error("Firebase error:", error);
        setOnline(false, t("status.dberror"));
        logEvent(t("log.dberror"), "danger");
    }
);

function setOnline(online, text) {
    const box = $("systemStatus");
    box.className = "pill " + (online ? "online" : "offline");
    $("systemText").textContent = text || t(online ? "status.online" : "status.offline");
}

setInterval(() => {
    const online = lastUpdateTime !== 0 && Date.now() - lastUpdateTime <= OFFLINE_AFTER_MS;
    setOnline(online);
    if (prevOnline !== null && prevOnline !== online)
        logEvent(t(online ? "log.online" : "log.offline"), online ? "ok" : "warn");
    if (!online || prevOnline !== online) applyHero();     // keeps "offline for N min" fresh and flips the banner when status changes
    prevOnline = online;
}, 1000);

let firstLiveT = null;

function showStats(key, prefix, decimals) {
    const a = stats[key];
    if (!a.length) return;
    $(prefix + "Min").textContent = Math.min(...a).toFixed(decimals);
    $(prefix + "Max").textContent = Math.max(...a).toFixed(decimals);
    $(prefix + "Avg").textContent = (a.reduce((s, v) => s + v, 0) / a.length).toFixed(decimals);
}

async function loadHistory() {
    try {
        await serverOffsetReady;
        const off = serverOffset;
        const snap = await get(ref(database, "history"));
        const raw = snap.val();
        if (!raw) { logEvent(t("log.nohist"), "warn"); return; }

        const until = (firstLiveT ?? Date.now()) - DISPLAY_DELAY_MS;   // only readings that are at least 1 s old
        const stamp = (r) => {
            let v = Number(r.t ?? r.timestamp ?? r.time ?? r.lastUpdate);
            if (v > 0 && v < 1e11) v *= 1000;                     // seconds -> milliseconds
            return v;
        };
        const rows = Object.values(raw)
            .filter((r) => r && typeof r === "object")
            .map((r) => ({ ...r, t: stamp(r) - off }))
            .filter((r) => Number.isFinite(r.t) && r.t < until)
            .sort((a, b) => a.t - b.t)
            .slice(-MAX_POINTS);
        if (!rows.length) { logEvent(t("log.histbad"), "warn"); return; }

        const instant = (firstLiveT === null && Date.now() - rows[rows.length - 1].t < 30000) ? rows[rows.length - 1] : null;
        const fill = instant ? rows.slice(0, -1) : rows;

        const num = (v) => Number(v || 0);
        const col = (f) => fill.map((r) => num(r[f]));

        seedSeries(envChart, fill, ["temperature", "humidity"]);
        seedSeries(gasChart, fill, ["gas"]);
        seedSeries(accelChart, fill, ["accelX", "accelY", "accelZ"]);
        if (!lastLiveT) seedInterval(fill);

        stats.temp.splice(0, 0, ...col("temperature"));
        stats.hum.splice(0, 0, ...col("humidity"));
        stats.gas.splice(0, 0, ...col("gas"));
        showStats("temp", "temp", 1); showStats("hum", "hum", 1); showStats("gas", "gas", 0);

        [["temp", "temperature"], ["hum", "humidity"], ["gas", "gas"]].forEach(([k, f]) => {
            hist[k].splice(0, 0, ...fill.map((r) => ({ t: r.t, v: num(r[f]) })));
            if (hist[k].length > 60) hist[k].splice(0, hist[k].length - 60);
        });

        hist.tilt.splice(0, 0, ...fill.map((r) => ({ t: r.t, v: tiltDeg(num(r.accelX), num(r.accelY), num(r.accelZ)) })));
        if (hist.tilt.length > 60) hist.tilt.splice(0, hist.tilt.length - 60);

        [["gas", "gasWarning"], ["slide", "accelWarning"]].forEach(([kind, flag]) => {
            let runStart = null, runEnd = null, inRun = false;
            rows.forEach((x) => {
                if (x[flag] === true) { if (!inRun) { runStart = x.t; inRun = true; } runEnd = x.t; }
                else inRun = false;
            });
            if (runStart === null) return;
            const r = recent[kind] || (recent[kind] = { start: null, end: null, active: false });
            if (r.active) { if (inRun && (!r.start || runStart < r.start)) r.start = runStart; }   // still on: use its real start
            else if (!r.end || r.end < runEnd) { r.start = runStart; r.end = runEnd; }
        });
        try { localStorage.setItem("msm_recent", JSON.stringify(recent)); } catch { /* ignore */ }

        const warnGas = rows.filter((x) => x.gasWarning === true && num(x.gas) > 0).map((x) => num(x.gas));
        if (warnGas.length) { GAS_LIMIT = Math.min(...warnGas); saveNum("msm_gas_limit", GAS_LIMIT); }

        const past = [];
        [["gas", "gasWarning", t("log.gasOn"), t("log.gasOff")],
         ["slide", "accelWarning", t("log.slideOn"), t("log.slideOff")]].forEach(([, flag, onTxt, offTxt]) => {
            let was = false;
            rows.forEach((x) => {
                const on = x[flag] === true;
                if (on && !was) past.push({ t: x.t, level: "danger", text: `${onTxt} <em>${t("log.earlier")}</em>` });
                if (!on && was) past.push({ t: x.t, level: "ok", text: `${offTxt} <em>${t("log.earlier")}</em>` });
                was = on;
            });
        });
        past.sort((a, b) => b.t - a.t).slice(0, 10).forEach((e) => logEvent(e.text, e.level, e.t, true));

        const lastRow = rows[rows.length - 1];
        if (prevGas === null && typeof lastRow.gasWarning === "boolean") prevGas = lastRow.gasWarning;
        if (prevSlide === null && typeof lastRow.accelWarning === "boolean") prevSlide = lastRow.accelWarning;

        if (instant && firstLiveT === null) showReading({ ...instant, lastUpdate: instant.t + serverOffset });

        const mins = Math.max(1, Math.round((rows[rows.length - 1].t - rows[0].t) / 60000));
        const agoTxt = Date.now() - lastRow.t > 2 * 60000 ? t("log.histold", { ago: ago(Date.now() - lastRow.t) }) : "";
        logEvent(t("log.histloaded", { n: rows.length, mins, old: agoTxt }), "ok");
    } catch (err) {
        console.error("History load failed:", err);
        logEvent(t("log.histfail"), "warn");
    }
}
loadHistory();

logEvent(t("log.started"), "ok");
