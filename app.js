/* ======================== app.js ======================== */
// ---------- Utilities & Constants ----------
const qs = (s, r = document) => r.querySelector(s);
const STORAGE_KEY = "wifiqr_state";
const QR_SIZE = 320; // px
const QR_MARGIN = 12; // px (for composed PNG)

// ฟังก์ชัน escapeWiFi ใช้สำหรับ escape อักขระพิเศษที่อาจทำให้สตริง Wi-Fi QR ผิดพลาด
// เช่น \ ; : , " จะถูกเติมเครื่องหมาย \ ข้างหน้า
const escapeWiFi = (str) =>
  (str || "").replace(/[\\\;\:\,\"]/g, (m) => "\\" + m);
// ฟังก์ชัน buildWiFiString สร้างสตริงมาตรฐานของ Wi-Fi QR code
const buildWiFiString = ({ auth, ssid, password }) => {
  const parts = [`WIFI:T:${auth};`, `S:${escapeWiFi(ssid)};`];
  if (auth && password) parts.push(`P:${escapeWiFi(password)};`);
  parts.push("");
  return parts.join("") + ";";
};

// Elements
let form,
  ssidEl,
  pwdEl,
  authEl,
  errorBox,
  togglePwd,
  resetBtn,
  modalEl,
  modalQrBox,
  modalDownloadBtn,
  modalPrintBtn,
  modalCloseBtn;
let qr;

// ---------- Persistence ----------

function saveState() {
  const state = {
    ssid: ssidEl.value,
    password: pwdEl.value,
    auth: authEl.value,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    if (s.ssid) ssidEl.value = s.ssid;
    if (s.password) pwdEl.value = s.password;
    if (s.auth !== undefined) authEl.value = s.auth;
  } catch {}
}

// ---------- Validation ----------
function clearError() {
  errorBox.classList.remove("show");
  errorBox.textContent = "";
}
function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.add("show");
}
function validate() {
  clearError();
  const ssid = (ssidEl.value || "").trim();
  const auth = authEl.value;
  const password = pwdEl.value || "";
  if (!ssid) {
    showError("SSID is required.");
    return false;
  }
  if (auth === "WEP" && password && password.length < 5) {
    showError("WEP passwords should be 5 or 13 ASCII (or 10/26 hex).");
    return false;
  }
  return true;
}

// ---------- QR & Modal ----------
function openModal() {
  modalEl.classList.add("show");
  modalEl.setAttribute("aria-hidden", "false");
}
function closeModal() {
  modalEl.classList.remove("show");
  modalEl.setAttribute("aria-hidden", "true");
  modalQrBox.innerHTML = "";
  qr = null;
}
function renderQR() {
  if (!validate()) return;
  const text = buildWiFiString({
    auth: authEl.value,
    ssid: ssidEl.value.trim(),
    password: pwdEl.value,
  });
  modalQrBox.setAttribute("aria-busy", "true");
  modalQrBox.innerHTML = "";
  qr = new QRCode(modalQrBox, {
    text,
    width: QR_SIZE,
    height: QR_SIZE,
    correctLevel: QRCode.CorrectLevel.M,
  });
  openModal();
  saveState();
  modalQrBox.setAttribute("aria-busy", "false");
  return text;
}

function triggerDownload(url) {
  const a = document.createElement("a");
  const name = (ssidEl.value || "wifi").replace(/\s+/g, "_");
  a.href = url;
  a.download = `wifi_qr_${name}.png`;
  a.click();
}

function currentQrDataUrl(callback) {
  const img = modalQrBox.querySelector("img");
  const canvas = modalQrBox.querySelector("canvas");
  if (canvas) return callback(canvas.toDataURL("image/png"));
  if (img) {
    const c = document.createElement("canvas");
    c.width = QR_SIZE + QR_MARGIN * 2;
    c.height = QR_SIZE + QR_MARGIN * 2;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    const tmp = new Image();
    tmp.crossOrigin = "anonymous";
    tmp.onload = () => {
      ctx.drawImage(tmp, QR_MARGIN, QR_MARGIN, QR_SIZE, QR_SIZE);
      callback(c.toDataURL("image/png"));
    };
    tmp.src = img.src;
  }
}
function onDownload() {
  currentQrDataUrl((url) => triggerDownload(url));
}

function onPrint() {
  currentQrDataUrl((src) => {
    const w = window.open("", "_blank");
    const size = QR_SIZE + QR_MARGIN * 2;
    w.document.write(
      `<!doctype html><title>Print QR</title><style>body{display:flex;align-items:center;justify-content:center;height:100vh;margin:0}</style><img src="${src}" width="${size}" height="${size}"/>`
    );
    w.document.close();
    w.focus();
    w.print();
  });
}

function onFormSubmit(e) {
  e.preventDefault();
  renderQR();
}
function onTogglePwd() {
  const next = pwdEl.getAttribute("type") === "password" ? "text" : "password";
  pwdEl.setAttribute("type", next);
  togglePwd.textContent = next === "password" ? "👁️" : "🙈";
  pwdEl.focus();
}
function onReset() {
  form.reset();
  localStorage.removeItem(STORAGE_KEY);
  if (modalEl.classList.contains("show")) closeModal();
}
function onOverlayClick(e) {
  if (e.target === modalEl) closeModal();
}
function reRenderIfOpen() {
  if (qr) renderQR();
}
function bindEvents() {
  form.addEventListener("submit", onFormSubmit);
  [ssidEl, pwdEl, authEl].forEach((el) =>
    el.addEventListener("change", reRenderIfOpen)
  );
  togglePwd.addEventListener("click", onTogglePwd);
  resetBtn.addEventListener("click", onReset);
  modalDownloadBtn.addEventListener("click", onDownload);
  modalPrintBtn.addEventListener("click", onPrint);
  modalCloseBtn.addEventListener("click", closeModal);
  modalEl.addEventListener("click", onOverlayClick);
}

function init() {
  form = qs("#wifiForm");
  ssidEl = qs("#ssid");
  pwdEl = qs("#password");
  authEl = qs("#auth");
  errorBox = qs("#errorBox");
  togglePwd = qs("#togglePwd");
  resetBtn = qs("#resetBtn");
  modalEl = qs("#qrModal");
  modalQrBox = qs("#modalQr");
  modalDownloadBtn = qs("#modalDownloadBtn");
  modalPrintBtn = qs("#modalPrintBtn");
  modalCloseBtn = qs("#modalCloseBtn");
  loadState();
  pwdEl.setAttribute("type", "password");
  bindEvents();
}

document.addEventListener("DOMContentLoaded", init);
