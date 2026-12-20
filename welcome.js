// หน้าต้อนรับ: ทักทายตามเวลา ปัดขึ้นเพื่อเข้าหน้าจดการบ้าน
const NAME_KEY = 'homework-name';
let userName = '';
try { userName = localStorage.getItem(NAME_KEY) || ''; } catch (e) {}

const setup = document.getElementById('setup');
const nameInput = document.getElementById('nameInput');

const welcome = document.getElementById('welcome');
const homework = document.getElementById('homework');
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'; // เริ่มเร็ว ค่อย ๆ ช้าลงอย่างนุ่มนวล
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPEED = reduceMotion ? 1 : 650; // มิลลิวินาที

function greeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return ['🌤️', 'อรุณสวัสดิ์', 'เริ่มวันใหม่ด้วยการเช็กการบ้านกันนะ'];
  if (hour >= 11 && hour < 13) return ['☀️', 'สวัสดีตอนเที่ยง', 'พักกินข้าวแล้วอย่าลืมการบ้านนะ'];
  if (hour >= 13 && hour < 17) return ['🌼', 'สวัสดีตอนบ่าย', 'บ่ายนี้ทำการบ้านสักข้อไหม'];
  if (hour >= 17 && hour < 21) return ['🌇', 'สวัสดีตอนเย็น', 'เย็นนี้เคลียร์การบ้านให้เสร็จกัน'];
  return ['🌙', 'ราตรีสวัสดิ์', 'ดึกแล้ว ทำเท่าที่ไหวแล้วพักผ่อนด้วยนะ'];
}

function fillWelcome() {
  const [emoji, title, text] = greeting();
  const icon = document.getElementById('greetEmoji');
  icon.textContent = emoji;
  // ☀️ หมุนช้า ๆ ส่วนไอคอนอื่นลอยขึ้นลง
  icon.className = emoji === '☀️' ? 'emoji sun' : 'emoji float';
  document.getElementById('greetTitle').textContent = `${title}, ${userName}`;
  document.getElementById('greetText').textContent = text;
  // สรุปจำนวนงานจากข้อมูลที่บันทึกไว้ (อ่านอย่างเดียว)
  let left = 0;
  try { left = JSON.parse(localStorage.getItem('homework-table') || '[]').filter(t => !t.done).length; } catch (e) {}
  document.getElementById('welcomeSummary').textContent =
    left ? `ตอนนี้เหลือการบ้าน ${left} งาน` : 'ตอนนี้ไม่มีการบ้านค้าง';
}

// ตั้งค่าการเคลื่อนไหวของหน้าแรก (ms = 0 คือขยับตามนิ้วทันที)
function moveWelcome(y, ms) {
  welcome.style.transition = ms ? `transform ${ms}ms ${EASE}, opacity ${ms}ms ${EASE}` : 'none';
  welcome.style.transform = `translateY(${y}px)`;
  welcome.style.opacity = String(Math.max(0, 1 - Math.abs(y) / (window.innerHeight * 0.7)));
}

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

let busy = false;

function showHomework() {
  if (busy || welcome.hidden) return;
  busy = true;
  // หน้าตารางค่อย ๆ ลอยขึ้นมาพร้อมกับที่หน้าแรกเลื่อนขึ้นไป
  homework.hidden = false;
  window.scrollTo(0, 0);
  homework.style.transition = 'none';
  homework.style.opacity = '0';
  homework.style.transform = 'translateY(48px)';
  void homework.offsetHeight; // บังคับให้เบราว์เซอร์จำค่าเริ่มต้นก่อน
  homework.style.transition = `transform ${SPEED}ms ${EASE}, opacity ${SPEED}ms ${EASE}`;
  homework.style.opacity = '1';
  homework.style.transform = 'translateY(0)';
  moveWelcome(-window.innerHeight * 0.45, SPEED);
  welcome.style.opacity = '0';
  setTimeout(() => {
    welcome.hidden = true;
    welcome.style.transition = welcome.style.transform = welcome.style.opacity = '';
    homework.style.transition = homework.style.transform = homework.style.opacity = '';
    busy = false;
  }, SPEED + 30);
}

function showWelcome() {
  if (busy) return;
  fillWelcome();
  if (welcome.hidden === false) return;
  busy = true;
  // หน้าแรกค่อย ๆ ลอยลงมาปิดหน้าตาราง
  welcome.hidden = false;
  moveWelcome(-window.innerHeight * 0.25, 0);
  welcome.style.opacity = '0';
  void welcome.offsetHeight;
  moveWelcome(0, SPEED);
  welcome.style.opacity = '1';
  setTimeout(() => {
    homework.hidden = true;
    welcome.style.transition = welcome.style.transform = welcome.style.opacity = '';
    busy = false;
  }, SPEED + 30);
}

// ปัดขึ้นเพื่อเข้าตาราง: หน้าแรกขยับตามนิ้ว ปล่อยแล้วเลื่อนต่อหรือเด้งกลับ
let startY = null;
let dragY = 0;
welcome.addEventListener('pointerdown', e => {
  if (busy || e.target.closest('button')) return;
  startY = e.clientY;
  dragY = 0;
  welcome.setPointerCapture(e.pointerId);
});
welcome.addEventListener('pointermove', e => {
  if (startY === null) return;
  dragY = Math.min(0, e.clientY - startY);
  moveWelcome(dragY, 0);
});
function endDrag() {
  if (startY === null) return;
  startY = null;
  if (dragY < -80) showHomework();
  else moveWelcome(0, SPEED / 2); // ลากไม่พอ เด้งกลับที่เดิม
  dragY = 0;
}
welcome.addEventListener('pointerup', endDrag);
welcome.addEventListener('pointercancel', endDrag);
welcome.addEventListener('wheel', e => { if (e.deltaY > 10) showHomework(); }, { passive: true });
document.addEventListener('keydown', e => {
  if (e.target.closest('button, input')) return;
  if (!welcome.hidden && ['ArrowDown', 'PageDown', 'Enter', ' '].includes(e.key)) showHomework();
});

document.getElementById('back').onclick = showWelcome;

// ลงทะเบียนชื่อ: บันทึกในเครื่อง แล้วไปหน้าทักทาย
document.getElementById('nameForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;
  userName = name;
  try { localStorage.setItem(NAME_KEY, name); } catch (err) {}
  nameInput.blur();
  setup.hidden = true;
  showWelcome();
});

document.getElementById('changeName').onclick = () => {
  welcome.hidden = true;
  setup.hidden = false;
  nameInput.value = userName;
  writeWelcome();
  nameInput.focus();
};

homework.hidden = true;
if (userName) {
  fillWelcome();
} else {
  welcome.hidden = true; // ยังไม่เคยใส่ชื่อ: เริ่มที่หน้าใส่ชื่อก่อน
  setup.hidden = false;
  resetInk();
  setTimeout(writeWelcome, 1800); // รอให้หน้าโลโก้จางหายก่อนแล้วค่อยเริ่มเขียน
}
