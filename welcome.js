// เปิดแอป: โลโก้ (CSS) -> ครั้งแรกใส่ชื่อ -> หน้าตาราง   ครั้งถัดไปไปหน้าตารางเลย
const NAME_KEY = 'homework-name';
let userName = '';
try { userName = localStorage.getItem(NAME_KEY) || ''; } catch (e) {}

const setup = document.getElementById('setup');
const homework = document.getElementById('homework');
const nameInput = document.getElementById('nameInput');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// คำว่า Welcome ถูกเขียนทีละตัวอักษร: เส้นขอบวาดก่อน แล้วสีค่อย ๆ เติมเข้าไป
const inkPaths = [...document.querySelectorAll('#welcomeInk .ink')];
const inkLens = inkPaths.map(p => p.getTotalLength());
let inkFrame = 0;

function resetInk() {
  cancelAnimationFrame(inkFrame);
  inkPaths.forEach((p, i) => {
    p.style.strokeDasharray = inkLens[i];
    p.style.strokeDashoffset = inkLens[i];
    p.style.fillOpacity = '0';
    p.style.strokeOpacity = '0';
  });
}

function writeWelcome() {
  resetInk();
  const duration = reduceMotion ? 1 : 2600;
  const start = performance.now();
  const n = inkPaths.length;
  const WINDOW = 0.42; // ช่วงเวลาที่แต่ละตัวอักษรใช้เขียน (สัดส่วนของทั้งหมด)
  const ease = v => 1 - Math.pow(1 - v, 3);
  const step = now => {
    const t = Math.min(1, (now - start) / duration);
    inkPaths.forEach((p, i) => {
      const from = (i / n) * (1 - WINDOW);
      const k = Math.max(0, Math.min(1, (t - from) / WINDOW));
      p.style.strokeOpacity = k > 0 ? '1' : '0';
      p.style.strokeDashoffset = inkLens[i] * (1 - ease(Math.min(1, k * 1.7)));
      p.style.fillOpacity = String(Math.max(0, (k - 0.55) / 0.45));
    });
    if (t < 1) inkFrame = requestAnimationFrame(step);
    else inkPaths.forEach(p => { p.style.strokeOpacity = '0'; p.style.fillOpacity = '1'; });
  };
  inkFrame = requestAnimationFrame(step);
}


function closeSetup() {
  nameInput.blur();
  setup.classList.add('leaving'); // จางหายอย่างนุ่มนวล แล้วค่อยซ่อน
  setTimeout(() => { setup.hidden = true; setup.classList.remove('leaving'); }, reduceMotion ? 1 : 450);
}

// หน้าใส่ชื่อ (ครั้งแรกเท่านั้น)
document.getElementById('nameForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;
  saveName(name);
  closeSetup();
});

function saveName(name) {
  userName = name;
  try { localStorage.setItem(NAME_KEY, name); } catch (err) {}
}

// ตั้งค่า: ฟันเฟือง -> Settings -> Account -> แก้ชื่อ
const settings = document.getElementById('settings');
const settingsMain = document.getElementById('settingsMain');
const accountView = document.getElementById('accountView');
const accountName = document.getElementById('accountName');
const accountSaved = document.getElementById('accountSaved');
const settingsTitle = document.getElementById('settingsTitle');
const backIcon = document.getElementById('backIcon');
let settingsPage = 'main';

function showSettingsPage(page) {
  settingsPage = page;
  settingsMain.hidden = page !== 'main';
  accountView.hidden = page !== 'account';
  settingsTitle.textContent = page === 'main' ? 'Settings' : 'Account information';
  // หน้าแรก = ปุ่มปิด (✕)   หน้าย่อย = ปุ่มย้อนกลับ (‹)
  backIcon.innerHTML = page === 'main' ? '<path d="M6 6l12 12M18 6L6 18"/>' : '<path d="M15 5l-7 7 7 7"/>';
  accountSaved.hidden = true;
  if (page === 'account') accountName.value = userName;
}

function openSettings() {
  showSettingsPage('main');
  settings.hidden = false;
  void settings.offsetHeight;
  settings.classList.add('open');
}

function closeSettings() {
  settings.classList.remove('open');
  setTimeout(() => { settings.hidden = true; }, reduceMotion ? 1 : 350);
}

document.getElementById('gear').onclick = openSettings;
document.getElementById('openAccount').onclick = () => showSettingsPage('account');
document.getElementById('settingsBack').onclick = () => (settingsPage === 'main' ? closeSettings() : showSettingsPage('main'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !settings.hidden) (settingsPage === 'main' ? closeSettings() : showSettingsPage('main'));
});
document.getElementById('accountForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = accountName.value.trim();
  if (!name) return;
  saveName(name);
  accountName.blur();
  accountSaved.hidden = false;
  setTimeout(() => { accountSaved.hidden = true; }, 2000);
});

if (!userName) {
  // ครั้งแรก: ซ่อนตัวหนังสือไว้ก่อน แล้วเริ่มเขียนหลังโลโก้จางหาย
  setup.hidden = false;
  resetInk();
  setTimeout(writeWelcome, 1800);
}
