const form = document.getElementById('form');
const list = document.getElementById('list');
const summary = document.getElementById('summary');

// โหลดการบ้านที่เคยบันทึกไว้
let tasks = JSON.parse(localStorage.getItem('homework-table')) || [];

const fields = ['date', 'subject', 'detail', 'due'];
const appReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  if (icon.startsWith('<svg')) i.innerHTML = icon; else i.textContent = icon;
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
function addToCalendar(task, triggers = ['-PT15H']) {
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
    ...triggers.flatMap(t => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, `TRIGGER:${t}`, 'END:VALARM']),
    'END:VEVENT', 'END:VCALENDAR'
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
    setLabel(edit, '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M17 3a2.83 2.83 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/></svg>', 'แก้ไข');
    edit.className = 'edit';
    edit.onclick = () => openEditor(task);

    cell(row, showDate(task.date));
    cell(row, task.subject, 'left');
    cell(row, task.detail, 'left');
    cell(row, showDate(task.due), 'due');
    cell(row, check);
    cell(row, edit);
  });

  // รายชื่อวิชาเดิมไว้ให้เลือก
  const options = [...new Set(tasks.map(t => t.subject))].map(name => new Option(name));
  document.getElementById('subjects').replaceChildren(...options);

  showAlerts();

  const left = tasks.filter(t => !t.done).length;
  summary.textContent = `เหลือการบ้าน ${left} งาน`;
}

// เมื่อกดปุ่มเพิ่มการบ้าน
form.onsubmit = event => {
  event.preventDefault(); // ไม่ให้หน้าเว็บรีโหลด
  const values = {};
  fields.forEach(name => values[name] = document.getElementById(name).value);
  const newTask = { ...values, done: false };
  tasks.push(newTask);
  form.reset();
  save();
  if (newTask.due && daysLeft(newTask.due) >= 0) openRemind(newTask);
};

// หน้าเลือกเวลาเตือนในปฏิทิน
const remindBox = document.getElementById('remind');
let remindTask = null;
function openRemind(task) {
  remindTask = task;
  remindBox.querySelectorAll('input').forEach((box, i) => box.checked = i === 0);
  remindBox.classList.add('open');
}
function closeRemind() { remindBox.classList.remove('open'); remindTask = null; }
document.getElementById('remindSkip').onclick = closeRemind;
document.getElementById('remindOk').onclick = () => {
  const chosen = [...remindBox.querySelectorAll('input:checked')].map(box => box.value);
  if (remindTask && chosen.length) addToCalendar(remindTask, chosen);
  closeRemind();
};

// หน้าแก้ไขงาน: แสดงรายละเอียด แก้ไขได้ และลบได้
const editor = document.getElementById('editor');
const editorForm = document.getElementById('editorForm');
const editorRemind = document.getElementById('editorRemind');
let current = null;

function openEditor(task) {
  current = task;
  fields.forEach(name => document.getElementById('e_' + name).value = task[name] || '');
  editorRemind.hidden = !(!task.done && task.due && daysLeft(task.due) >= 0);
  editor.hidden = false;
  void editor.offsetHeight;
  editor.classList.add('open');
}

function closeEditor() {
  editor.classList.remove('open');
  document.activeElement && document.activeElement.blur();
  setTimeout(() => { editor.hidden = true; current = null; }, appReduceMotion ? 1 : 350);
}

editorForm.onsubmit = event => {
  event.preventDefault();
  if (!current) return;
  fields.forEach(name => current[name] = document.getElementById('e_' + name).value);
  closeEditor();
  save();
};

document.getElementById('editorDelete').onclick = () => {
  if (current && confirm('ลบการบ้านนี้ใช่ไหม')) {
    tasks = tasks.filter(t => t !== current);
    closeEditor();
    save();
  }
};
editorRemind.onclick = () => { if (current) openRemind(current); };
document.getElementById('editorClose').onclick = closeEditor;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !editor.hidden) closeEditor(); });

render();

// นำเข้ารายการจากไฟล์ส่วนตัว (อ่านในเครื่องเท่านั้น ไม่ได้อัปโหลดไปไหน)
document.getElementById('import').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  if (tasks.length === 0 || confirm('แทนที่รายการทั้งหมดด้วยข้อมูลในไฟล์ใช่ไหม')) {
    tasks = JSON.parse(await file.text());
    save();
  }
  event.target.value = '';
};
