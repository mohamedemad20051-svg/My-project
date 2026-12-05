// ===== الكلاس Student مع التغليف وحارس الأمان =====
class Student {
  #name;
  #grades;
  #attendance;

  constructor(name, grades, attendance) {
    this.name = name;
    this.grades = grades;
    this.attendance = attendance;
  }

  // دالة مساعدة خاصة: تتأكد أن القيمة رقم بين 0 و 100
  static #validateScore(value, label) {
    if (String(value ?? "").trim() === "") {
      throw new Error(`حقل ${label} مطلوب ولا يمكن تركه فارغاً.`);
    }
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0 || number > 100) {
      throw new Error(`قيمة ${label} يجب أن تكون رقماً بين 0 و 100.`);
    }
    return number;
  }

  set name(value) {
    const cleanName = String(value ?? "").trim();
    if (cleanName === "") {
      throw new Error("من فضلك أدخل اسم الطالب.");
    }
    this.#name = cleanName;
  }

  get name() {
    return this.#name;
  }

  set grades(values) {
    if (!Array.isArray(values) || values.length !== 3) {
      throw new Error("يجب إدخال درجات المواد الثلاث.");
    }
    this.#grades = values.map((value, index) =>
      Student.#validateScore(value, `درجة المادة ${index + 1}`)
    );
  }

  get grades() {
    return [...this.#grades];
  }

  set attendance(value) {
    this.#attendance = Student.#validateScore(value, "نسبة الحضور");
  }

  get attendance() {
    return this.#attendance;
  }

  getAverage() {
    const total = this.#grades.reduce((sum, grade) => sum + grade, 0);
    return total / this.#grades.length;
  }
}

// ===== سلة حفظ الطلاب =====
const studentsList = [];
const MERCY_POINTS = 5;

// ===== الإمساك بعناصر الشاشة =====
const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const studentsCount = document.getElementById("studentsCount");
const reportBox = document.getElementById("reportBox");
const searchInput = document.getElementById("searchInput");
const themeBtn = document.getElementById("themeBtn");
const statTotal = document.getElementById("statTotal");
const statAverage = document.getElementById("statAverage");
const statStruggling = document.getElementById("statStruggling");

const inputs = [nameInput, grade1Input, grade2Input, grade3Input, attendanceInput];

// ===== دوال العرض =====

// تمنع تنفيذ أي كود HTML يكتبه المستخدم داخل الاسم
function escapeHTML(text) {
  const element = document.createElement("div");
  element.textContent = text;
  return element.innerHTML;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function getRating(average) {
  if (average >= 85) return { label: "ممتاز", color: "success" };
  if (average >= 75) return { label: "جيد جداً", color: "primary" };
  if (average >= 65) return { label: "جيد", color: "info" };
  if (average >= 50) return { label: "مقبول", color: "secondary" };
  return { label: "ضعيف", color: "danger" };
}

const isStruggling = (student) => student.getAverage() >= 40 && student.getAverage() < 50;

function renderStats() {
  const total = studentsList.reduce((sum, student) => sum + student.getAverage(), 0);
  statTotal.textContent = studentsList.length;
  statAverage.textContent = studentsList.length ? (total / studentsList.length).toFixed(2) : "0";
  statStruggling.textContent = studentsList.filter(isStruggling).length;
  studentsCount.textContent = studentsList.length;
}

function renderStudents() {
  renderStats();
  const query = searchInput.value.trim();
  const visible = studentsList.filter((student) => student.name.includes(query));

  if (visible.length === 0) {
    const message = studentsList.length ? "لا توجد نتائج مطابقة." : "لم تتم إضافة أي طالب بعد.";
    studentsBox.innerHTML = `<p class="text-secondary text-center my-3">${message}</p>`;
    return;
  }

  const items = visible
    .map((student) => {
      const average = student.getAverage();
      const rating = getRating(average);
      return `
      <li class="list-group-item bg-transparent px-1 student-item">
        <div class="d-flex justify-content-between align-items-center gap-2">
          <span class="fw-bold">${escapeHTML(student.name)}</span>
          <span class="badge text-bg-${rating.color}">${rating.label}</span>
        </div>
        <div class="progress my-2" style="height:6px">
          <div class="progress-bar bg-${rating.color}" style="width:${average}%"></div>
        </div>
        <div class="d-flex justify-content-between align-items-end gap-2">
          <small class="text-secondary">الدرجات: ${student.grades.join(" | ")}<br>المتوسط: ${average.toFixed(2)} — الحضور: ${student.attendance}%</small>
          <button type="button" class="btn btn-sm btn-outline-danger py-1" data-index="${studentsList.indexOf(student)}">حذف</button>
        </div>
      </li>`;
    })
    .join("");

  studentsBox.innerHTML = `<ul class="list-group list-group-flush">${items}</ul>`;
}

// ===== حفظ البيانات في المتصفح =====
function saveStudents() {
  const data = studentsList.map(({ name, grades, attendance }) => ({ name, grades, attendance }));
  try {
    localStorage.setItem("students", JSON.stringify(data));
  } catch (error) {
    showError("تعذر حفظ البيانات في المتصفح.");
  }
}

function loadStudents() {
  try {
    const data = JSON.parse(localStorage.getItem("students")) || [];
    data.forEach((s) => studentsList.push(new Student(s.name, s.grades, s.attendance)));
  } catch (error) {
    showError("تعذر استرجاع البيانات المحفوظة.");
  }
}

function resetReport() {
  reportBox.innerHTML = `<p class="text-secondary text-center mb-0">اضغط على "تفعيل لجنة الرأفة" لعرض التقرير.</p>`;
}

searchInput.oninput = renderStudents;

studentsBox.onclick = function (event) {
  const button = event.target.closest("button[data-index]");
  if (!button) return;
  const index = Number(button.dataset.index);
  if (!confirm(`هل تريد حذف الطالب "${studentsList[index].name}"؟`)) return;
  studentsList.splice(index, 1);
  clearError();
  saveStudents();
  renderStudents();
  resetReport();
};

function setTheme(theme) {
  document.documentElement.setAttribute("data-bs-theme", theme);
  themeBtn.textContent = theme === "dark" ? "الوضع النهاري" : "الوضع الليلي";
}

themeBtn.onclick = function () {
  const next = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
  setTheme(next);
  try { localStorage.setItem("theme", next); } catch (error) { /* الحفظ اختياري */ }
};

// الضغط على Enter يضيف الطالب
inputs.forEach((input) => {
  input.onkeydown = (event) => { if (event.key === "Enter") addBtn.click(); };
});

// ===== زر إضافة طالب =====
addBtn.onclick = function () {
  try {
    // المتصفح يعطي قيمة فارغة لو كُتب في حقل الأرقام نص غير صالح
    const student = new Student(
      nameInput.value,
      [grade1Input.value, grade2Input.value, grade3Input.value],
      attendanceInput.value
    );

    studentsList.push(student);
    searchInput.value = "";
    clearError();
    saveStudents();
    renderStudents();

    inputs.forEach((input) => (input.value = ""));
    resetReport();
    nameInput.focus();
  } catch (error) {
    showError(error.message);
  }
};

// ===== زر لجنة الرأفة =====
mercyBtn.onclick = function () {
  clearError();

  if (studentsList.length === 0) {
    showError("لا يوجد طلاب بعد، أضف طالباً أولاً.");
    return;
  }

  // Filter: المتوسط من 40 إلى أقل من 50 (يشمل الكسور مثل 49.67)
  const struggling = studentsList.filter(isStruggling);

  // Map: إضافة 5 درجات رأفة (بدون تعديل البيانات الأصلية، فلا تتكرر الإضافة)
  const afterMercy = struggling.map((student) => ({
    name: student.name,
    oldAverage: student.getAverage(),
    newAverage: student.getAverage() + MERCY_POINTS,
  }));

  // Reduce: جمع المتوسطات الجديدة ثم القسمة مع منع القسمة على صفر
  const total = afterMercy.reduce((sum, student) => sum + student.newAverage, 0);
  const overallAverage = afterMercy.length > 0 ? total / afterMercy.length : 0;

  renderReport(afterMercy, overallAverage);
};

function renderReport(students, overallAverage) {
  if (students.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-success mb-0">
        عدد الطلاب المتعثرين: <strong>0</strong> — لا يوجد طلاب متوسطهم بين 40 و 49
      </div>`;
    return;
  }

  const rows = students
    .map((student) => `
      <tr>
        <td class="student-item">${escapeHTML(student.name)}</td>
        <td>${student.oldAverage.toFixed(2)}</td>
        <td class="fw-bold text-success">${student.newAverage.toFixed(2)}</td>
      </tr>`)
    .join("");

  reportBox.innerHTML = `
    <div class="alert alert-warning">
      <div>عدد الطلاب المتعثرين: <strong>${students.length}</strong></div>
      <div class="student-item">أسماؤهم: <strong>${students.map((s) => escapeHTML(s.name)).join("، ")}</strong></div>
      <div>المتوسط العام بعد الرأفة: <strong>${overallAverage.toFixed(2)}</strong></div>
    </div>
    <div class="table-responsive">
      <table class="table table-striped align-middle text-center mb-0">
        <thead>
          <tr><th>الاسم</th><th>قبل الرأفة</th><th>بعد الرأفة</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

// ===== تشغيل التطبيق =====
let savedTheme = "light";
try { savedTheme = localStorage.getItem("theme") || "light"; } catch (error) { /* الوضع الافتراضي */ }
setTheme(savedTheme);
loadStudents();
renderStudents();
