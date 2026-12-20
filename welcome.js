// หน้าต้อนรับ: ทักทายตามเวลา แล้วกดเข้าไปหน้าจดการบ้าน
const NAME = 'Gee'; // เปลี่ยนชื่อตรงนี้ได้

const welcome = document.getElementById('welcome');
const homework = document.getElementById('homework');

function greeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return ['🌤️', 'อรุณสวัสดิ์', 'เริ่มวันใหม่ด้วยการเช็กการบ้านกันนะ'];
  if (hour >= 11 && hour < 13) return ['☀️', 'สวัสดีตอนเที่ยง', 'พักกินข้าวแล้วอย่าลืมการบ้านนะ'];
  if (hour >= 13 && hour < 17) return ['🌼', 'สวัสดีตอนบ่าย', 'บ่ายนี้ทำการบ้านสักข้อไหม'];
  if (hour >= 17 && hour < 21) return ['🌇', 'สวัสดีตอนเย็น', 'เย็นนี้เคลียร์การบ้านให้เสร็จกัน'];
  return ['🌙', 'ราตรีสวัสดิ์', 'ดึกแล้ว ทำเท่าที่ไหวแล้วพักผ่อนด้วยนะ'];
}

function showWelcome() {
  const [emoji, title, text] = greeting();
  document.getElementById('greetEmoji').textContent = emoji;
  document.getElementById('greetTitle').textContent = `${title}, ${NAME}`;
  document.getElementById('greetText').textContent = text;
  // สรุปจำนวนงานจากข้อมูลที่บันทึกไว้ (อ่านอย่างเดียว)
  let left = 0;
  try { left = JSON.parse(localStorage.getItem('homework-table') || '[]').filter(t => !t.done).length; } catch (e) {}
  document.getElementById('welcomeSummary').textContent =
    left ? `ตอนนี้เหลือการบ้าน ${left} งาน` : 'ตอนนี้ไม่มีการบ้านค้าง';
  homework.hidden = true;
  welcome.hidden = false;
}

function showHomework() {
  welcome.hidden = true;
  homework.hidden = false;
  window.scrollTo(0, 0);
}

document.getElementById('enter').onclick = showHomework;
document.getElementById('back').onclick = showWelcome;
showWelcome();
