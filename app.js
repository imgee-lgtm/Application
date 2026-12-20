const form = document.getElementById('form');
const list = document.getElementById('list');
const summary = document.getElementById('summary');

// โหลดการบ้านที่เคยบันทึกไว้
let tasks = JSON.parse(localStorage.getItem('homework-table')) || [];

const fields = ['date', 'subject', 'detail', 'due'];
const submitButton = document.getElementById('submit');
const cancelButton = document.getElementById('cancel');
let editing = null; // งานที่กำลังแก้ไข

// นำข้อมูลเดิมขึ้นมาในฟอร์ม
function startEdit(task) {
  editing = task;
  fields.forEach(name => document.getElementById(name).value = task[name]);
  submitButton.textContent = 'บันทึกการแก้ไข';
  cancelButton.hidden = false;
  form.scrollIntoView({ behavior: 'smooth' });
}

// กลับเป็นฟอร์มเพิ่มงานตามปกติ
function stopEdit() {
  editing = null;
  form.reset();
  submitButton.textContent = 'เพิ่มการบ้าน';
  cancelButton.hidden = true;
}
cancelButton.onclick = stopEdit;

// บันทึกลงเครื่อง แล้ววาดหน้าจอใหม่
function save() {
  localStorage.setItem('homework-table', JSON.stringify(tasks));
  render();
}

// วันนี้ในรูปแบบ ปี-เดือน-วัน
function today() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

// แสดงวันที่แบบ 26 ต.ค. 69
function showDate(value) {
  if (!value) return '';
  return new Date(value + 'T00:00').toLocaleDateString('th-TH',
    { day: 'numeric', month: 'short', year: '2-digit' });
}

// ใส่ไอคอน + ข้อความให้ปุ่ม (จอเล็กจะเห็นเฉพาะไอคอน)
function setLabel(button, icon, text) {
  button.title = text;
  button.setAttribute('aria-label', text);
  const i = document.createElement('span');
  i.textContent = icon;
  const t = document.createElement('span');
  t.className = 'label';
  t.textContent = ' ' + text;
  button.replaceChildren(i, t);
}

// สร้างช่องในตาราง 1 ช่อง
function cell(row, content, className = '') {
  const td = row.insertCell();
  td.className = className;
  td.append(content);
}

// จำนวนวันที่เหลือก่อนถึงกำหนดส่ง
function daysLeft(due) {
  return Math.round((new Date(due + 'T00:00') - new Date(today() + 'T00:00')) / 86400000);
}

// แถบเตือนงานที่เลยกำหนด หรือต้องส่งภายใน 3 วัน
function showAlerts() {
  const box = document.getElementById('alerts');
  const urgent = tasks
    .filter(t => !t.done && t.due && daysLeft(t.due) <= 3)
    .sort((a, b) => a.due.localeCompare(b.due));

  box.hidden = urgent.length === 0;
  box.replaceChildren('🔔 อย่าลืมทำการบ้านนะ');
  urgent.forEach(t => {
    const days = daysLeft(t.due);
    const when = days < 0 ? `⚠️ เลยกำหนด ${-days} วัน`
      : days === 0 ? '🔥 ส่งวันนี้'
      : days === 1 ? '⏰ ส่งพรุ่งนี้'
      : `📌 อีก ${days} วัน`;
    const line = document.createElement('div');
    line.textContent = `${when}: ${t.detail} (${t.subject})`;
    box.append(line);
  });
}

// สร้างไฟล์ปฏิทิน ให้เตือน 18:00 น. ของวันก่อนส่ง
function addToCalendar(task) {
  const clean = text => text.replace(/[\\;,]/g, '\\$&');
  const day = task.due.replaceAll('-', '');
  const title = clean(`📚 อย่าลืมส่งงาน: ${task.detail} (${task.subject})`);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//My Homework//TH',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@my-homework`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${day}T090000`,
    `DTEND:${day}T100000`,
    `SUMMARY:${title}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`,
    'TRIGGER:-PT15H', // 15 ชั่วโมงก่อน 09:00 = 18:00 ของเมื่อวาน
    'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'
  ];
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  link.download = 'homework.ics';
  link.click();
}

function render() {
  list.innerHTML = '';
  tasks.sort((a, b) => a.date.localeCompare(b.date)); // เรียงตามวันที่สั่ง

  tasks.forEach(task => {
    const row = list.insertRow();
    if (task.done) row.className = 'done';
    else if (task.due && task.due < today()) row.className = 'late';

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = task.done;
    check.onchange = () => { task.done = check.checked; save(); };

    const edit = document.createElement('button');
    setLabel(edit, '✏️', 'แก้ไข');
    edit.className = 'edit';
    edit.onclick = () => startEdit(task);

    const del = document.createElement('button');
    setLabel(del, '🗑️', 'ลบ');
    del.onclick = () => {
      if (confirm('ลบการบ้านนี้ใช่ไหม')) {
        if (editing === task) stopEdit();
        tasks = tasks.filter(t => t !== task);
        save();
      }
    };

    cell(row, showDate(task.date));
    cell(row, task.subject, 'left');
    cell(row, task.detail, 'left');
    cell(row, showDate(task.due), 'due');
    cell(row, check);
    const actions = document.createElement('span');
    actions.append(edit, ' ', del);
    if (!task.done && task.due && daysLeft(task.due) >= 0) {
      const remind = document.createElement('button');
      setLabel(remind, '🔔', 'เตือน');
      remind.className = 'edit';
      remind.onclick = () => addToCalendar(task);
      actions.prepend(remind, ' ');
    }
    cell(row, actions);
  });

  // รายชื่อวิชาเดิมไว้ให้เลือก
  const options = [...new Set(tasks.map(t => t.subject))].map(name => new Option(name));
  document.getElementById('subjects').replaceChildren(...options);

  showAlerts();

  const left = tasks.filter(t => !t.done).length;
  summary.textContent = `เหลือการบ้าน ${left} งาน`;
}

// เมื่อกดปุ่มเพิ่ม หรือบันทึกการแก้ไข
form.onsubmit = event => {
  event.preventDefault(); // ไม่ให้หน้าเว็บรีโหลด
  const values = {};
  fields.forEach(name => values[name] = document.getElementById(name).value);

  if (editing) Object.assign(editing, values); // แก้งานเดิม
  else tasks.push({ ...values, done: false }); // เพิ่มงานใหม่

  stopEdit();
  save();
};

render();

// นำเข้ารายการจากไฟล์ส่วนตัว (อ่านในเครื่องเท่านั้น ไม่ได้อัปโหลดไปไหน)
document.getElementById('import').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  if (tasks.length === 0 || confirm('แทนที่รายการทั้งหมดด้วยข้อมูลในไฟล์ใช่ไหม')) {
    stopEdit();
    tasks = JSON.parse(await file.text());
    save();
  }
  event.target.value = '';
};
