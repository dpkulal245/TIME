const canvas = document.getElementById("worldMap");
const ctx = canvas.getContext("2d");

const latInput = document.getElementById("latInput");
const lngInput = document.getElementById("lngInput");
const applyCoordsBtn = document.getElementById("applyCoordsBtn");
const gpsBtn = document.getElementById("gpsBtn");
const locationLabel = document.getElementById("locationLabel");

const solarTimeEl = document.getElementById("solarTime");
const solarDateEl = document.getElementById("solarDate");
const zoneTimeEl = document.getElementById("zoneTime");
const zoneDateEl = document.getElementById("zoneDate");
const zoneOffsetBadge = document.getElementById("zoneOffsetBadge");
const utcTimeEl = document.getElementById("utcTime");
const utcDateEl = document.getElementById("utcDate");

let selectedLat = 12.2958;
let selectedLng = 76.6394;
let selectedName = "Mysuru, India";

// Simplified continent polygons [lng, lat] for crisp offline rendering
const continents = [
  // North America
  [[-168, 65], [-140, 70], [-95, 72], [-80, 62], [-60, 47], [-75, 35], [-81, 25], [-90, 21], [-97, 26], [-105, 20], [-84, 9], [-78, 9], [-115, 30], [-125, 49], [-150, 60]],
  // South America
  [[-78, 9], [-60, 5], [-35, -6], [-39, -15], [-48, -28], [-58, -38], [-68, -54], [-74, -52], [-71, -30], [-81, -5]],
  // Europe
  [[-9, 36], [-9, 43], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 61], [25, 71], [40, 67], [55, 68], [55, 50], [40, 45], [28, 41], [15, 38], [3, 43]],
  // Africa
  [[-17, 15], [-13, 28], [-5, 35], [10, 37], [32, 31], [43, 12], [51, 12], [40, -10], [35, -25], [20, -35], [15, -28], [12, -6], [9, 4], [-8, 5]],
  // Asia
  [[28, 41], [40, 45], [55, 50], [55, 68], [90, 75], [140, 72], [175, 66], [160, 55], [140, 42], [122, 40], [120, 23], [108, 21], [103, 2], [98, 16], [88, 22], [80, 8], [72, 20], [60, 25], [48, 30], [35, 32]],
  // Australia
  [[114, -22], [122, -14], [136, -12], [142, -11], [153, -28], [148, -38], [138, -35], [129, -32], [115, -34]]
];

function latLngToCanvas(lat, lng) {
  const x = ((lng + 180) / 360) * canvas.width;
  const y = ((90 - lat) / 180) * canvas.height;
  return { x, y };
}

function canvasToLatLng(x, y) {
  const lng = (x / canvas.width) * 360 - 180;
  const lat = 90 - (y / canvas.height) * 180;
  return {
    lat: Math.max(-90, Math.min(90, Number(lat.toFixed(4)))),
    lng: Math.max(-180, Math.min(180, Number(lng.toFixed(4))))
  };
}

function drawMap() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background ocean
  ctx.fillStyle = "#0b1120";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Longitude & Latitude grid lines (every 15 degrees)
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;
  for (let lng = -180; lng <= 180; lng += 15) {
    const { x } = latLngToCanvas(0, lng);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let lat = -90; lat <= 90; lat += 15) {
    const { y } = latLngToCanvas(lat, 0);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Equator & Prime Meridian highlights
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.5;
  const eq = latLngToCanvas(0, 0);
  ctx.beginPath();
  ctx.moveTo(0, eq.y);
  ctx.lineTo(canvas.width, eq.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(eq.x, 0);
  ctx.lineTo(eq.x, canvas.height);
  ctx.stroke();

  // Continents
  ctx.fillStyle = "#1e3a5f";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 1;
  continents.forEach((poly) => {
    ctx.beginPath();
    poly.forEach(([lng, lat], idx) => {
      const { x, y } = latLngToCanvas(lat, lng);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Active pin crosshairs & marker
  const pin = latLngToCanvas(selectedLat, selectedLng);

  ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(pin.x, 0);
  ctx.lineTo(pin.x, canvas.height);
  ctx.moveTo(0, pin.y);
  ctx.lineTo(canvas.width, pin.y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Outer pulse ring
  ctx.beginPath();
  ctx.arc(pin.x, pin.y, 10, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(251, 191, 36, 0.25)";
  ctx.fill();

  // Inner pin dot
  ctx.beginPath();
  ctx.arc(pin.x, pin.y, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#fbbf24";
  ctx.fill();
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// Equation of Time in minutes for a given Date
function getEquationOfTime(date) {
  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 0));
  const diff = date - startOfYear;
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  const B = ((2 * Math.PI) / 365) * (dayOfYear - 81);
  return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
}

function formatUTCShiftedDate(shiftedDate) {
  const pad = (n) => String(n).padStart(2, "0");
  const hours = pad(shiftedDate.getUTCHours());
  const minutes = pad(shiftedDate.getUTCMinutes());
  const seconds = pad(shiftedDate.getUTCSeconds());
  const dateStr = shiftedDate.toUTCString().slice(0, 16);
  return {
    time: `${hours}:${minutes}:${seconds}`,
    date: dateStr
  };
}

function updateClocks() {
  const now = new Date();
  const utcMs = now.getTime();

  // 1. UTC Time
  const utcFormatted = formatUTCShiftedDate(now);
  utcTimeEl.textContent = utcFormatted.time;
  utcDateEl.textContent = utcFormatted.date;

  // 2. True Solar Time (4 minutes per degree longitude + Equation of Time)
  const eotMinutes = getEquationOfTime(now);
  const solarOffsetMs = (selectedLng * 4 + eotMinutes) * 60 * 1000;
  const solarDateObj = new Date(utcMs + solarOffsetMs);
  const solarFormatted = formatUTCShiftedDate(solarDateObj);
  solarTimeEl.textContent = solarFormatted.time;
  solarDateEl.textContent = `${solarFormatted.date} (EoT: ${eotMinutes >= 0 ? "+" : ""}${eotMinutes.toFixed(1)}m)`;

  // 3. 15° Longitudinal Zone Time
  const zoneHours = Math.round(selectedLng / 15);
  const zoneOffsetMs = zoneHours * 3600 * 1000;
  const zoneDateObj = new Date(utcMs + zoneOffsetMs);
  const zoneFormatted = formatUTCShiftedDate(zoneDateObj);
  zoneTimeEl.textContent = zoneFormatted.time;
  zoneDateEl.textContent = zoneFormatted.date;

  const sign = zoneHours >= 0 ? "+" : "-";
  const absH = String(Math.abs(zoneHours)).padStart(2, "0");
  zoneOffsetBadge.textContent = `UTC ${sign}${absH}:00`;
}

function setLocation(lat, lng, customName = null) {
  selectedLat = Math.max(-90, Math.min(90, lat));
  selectedLng = Math.max(-180, Math.min(180, lng));
  latInput.value = selectedLat.toFixed(4);
  lngInput.value = selectedLng.toFixed(4);

  selectedName = customName || "Custom Pin";
  locationLabel.textContent = `${selectedName} (${selectedLat.toFixed(4)}°, ${selectedLng.toFixed(4)}°)`;

  drawMap();
  updateClocks();
}

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;
  const { lat, lng } = canvasToLatLng(x, y);
  setLocation(lat, lng);
});

applyCoordsBtn.addEventListener("click", () => {
  const lat = parseFloat(latInput.value);
  const lng = parseFloat(lngInput.value);
  if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
    setLocation(lat, lng);
  }
});

gpsBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser.");
    return;
  }
  gpsBtn.textContent = "Locating...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      gpsBtn.textContent = "📍 Use My GPS";
      setLocation(pos.coords.latitude, pos.coords.longitude, "Current GPS Location");
    },
    () => {
      gpsBtn.textContent = "📍 Use My GPS";
      alert("Unable to retrieve your location. Please check browser permissions.");
    }
  );
});

document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const lat = parseFloat(btn.dataset.lat);
    const lng = parseFloat(btn.dataset.lng);
    const name = btn.dataset.name;
    setLocation(lat, lng, name);
  });
});

// Initialize
drawMap();
updateClocks();
setInterval(updateClocks, 1000);
