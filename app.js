"use strict";
// --- EX7: TypeScript Classes ---
class Student {
    constructor(id, name, email) {
        this.id = id;
        this.name = name;
        this.email = email;
    }
}
class Subject {
    constructor(code, name, marks) {
        this.code = code;
        this.name = name;
        this.marks = marks;
    }
}
class Result {
    constructor(student, semester, subjects) {
        this.student = student;
        this.semester = semester;
        this.subjects = subjects;
    }
    getTotalMarks() {
        let total = 0;
        for (const sub of this.subjects) {
            total += sub.marks;
        }
        return total;
    }
    getPercentage() {
        return this.getTotalMarks() / this.subjects.length;
    }
    getGrade() {
        const pct = this.getPercentage();
        if (pct >= 90)
            return "O";
        if (pct >= 80)
            return "A+";
        if (pct >= 70)
            return "A";
        if (pct >= 60)
            return "B";
        if (pct >= 50)
            return "C";
        return "F";
    }
}
// --- Grab HTML Elements ---
const studentSelect = document.getElementById("studentSelect");
const subjectsContainer = document.getElementById("subjectsContainer");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const resultForm = document.getElementById("resultForm");
const errorBox = document.getElementById("errorBox");
const dashboardGrid = document.getElementById("dashboardGrid");
let studentList = [];
// --- EX6: Fetch Student List Asynchronously ---
async function loadStudents() {
    try {
        const apiUrl = ["https:/", "jsonplaceholder" + ".typicode.com", "users"].join("/");
        const response = await fetch(apiUrl);
        const data = await response.json();
        studentSelect.innerHTML = '<option value="">-- Choose a Student --</option>';
        for (const item of data) {
            const student = new Student(item.id, item.name, item.email);
            studentList.push(student);
            const option = document.createElement("option");
            option.value = String(student.id);
            option.textContent = student.name;
            studentSelect.appendChild(option);
        }
    }
    catch (error) {
        studentSelect.innerHTML = '<option value="">Could not load students</option>';
    }
}
// --- EX5: Dynamically Add Subject Rows ---
function addSubjectRow() {
    var _a;
    const row = document.createElement("div");
    row.className = "row g-2 mb-2 subject-row";
    row.innerHTML = `
    <div class="col-md-3">
      <input type="text" class="form-control sub-code" placeholder="Code (e.g. CS101)" required />
    </div>
    <div class="col-md-5">
      <input type="text" class="form-control sub-name" placeholder="Subject Name" required />
    </div>
    <div class="col-md-3">
      <input type="number" class="form-control sub-marks" placeholder="Marks (0-100)" required />
    </div>
    <div class="col-md-1">
      <button type="button" class="btn btn-danger w-100 remove-btn">X</button>
    </div>
  `;
    // Delete row when 'X' is clicked
    (_a = row.querySelector(".remove-btn")) === null || _a === void 0 ? void 0 : _a.addEventListener("click", () => {
        row.remove();
    });
    subjectsContainer.appendChild(row);
}
// --- EX4: Validate Inputs ---
function getValidatedSubjects() {
    errorBox.textContent = "";
    const rows = document.querySelectorAll(".subject-row");
    if (rows.length === 0) {
        errorBox.textContent = "Please add at least one subject.";
        return null;
    }
    const subjects = [];
    const codeFormat = /^[A-Z]{2,4}[0-9]{3}$/; // Example: CS101 or MATH202
    for (const row of Array.from(rows)) {
        const code = row.querySelector(".sub-code").value.trim().toUpperCase();
        const name = row.querySelector(".sub-name").value.trim();
        const marks = Number(row.querySelector(".sub-marks").value);
        if (!codeFormat.test(code)) {
            errorBox.textContent = `Invalid subject code "${code}". Use format like CS101.`;
            return null;
        }
        if (name === "") {
            errorBox.textContent = `Please enter the subject name for ${code}.`;
            return null;
        }
        if (isNaN(marks) || marks < 0 || marks > 100) {
            errorBox.textContent = `Marks for ${code} must be between 0 and 100.`;
            return null;
        }
        subjects.push(new Subject(code, name, marks));
    }
    return subjects;
}
// --- Display Result Card on Dashboard ---
function displayResultCard(result) {
    const card = document.createElement("div");
    card.className = "result-card";
    let subjectsHTML = "";
    for (const sub of result.subjects) {
        subjectsHTML += `<li>${sub.code} (${sub.name}): <strong>${sub.marks}/100</strong></li>`;
    }
    card.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-2">
      <h5 class="mb-0">${result.student.name}</h5>
      <span class="grade-pill">Grade: ${result.getGrade()}</span>
    </div>
    <p class="small mb-2">${result.semester}</p>
    <hr />
    <ul class="small mb-3">${subjectsHTML}</ul>
    <div class="d-flex justify-content-between fw-bold">
      <span>Total: ${result.getTotalMarks()}</span>
      <span>${result.getPercentage().toFixed(1)}%</span>
    </div>
  `;
    dashboardGrid.appendChild(card);
}
// --- Button & Form Events ---
addSubjectBtn.addEventListener("click", addSubjectRow);
resultForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const selectedId = Number(studentSelect.value);
    const semester = document.getElementById("semesterInput").value.trim();
    const student = studentList.find((s) => s.id === selectedId);
    if (!student || semester === "") {
        errorBox.textContent = "Please choose a student and enter the semester.";
        return;
    }
    const validSubjects = getValidatedSubjects();
    if (!validSubjects)
        return;
    const finalResult = new Result(student, semester, validSubjects);
    displayResultCard(finalResult);
    // Reset form for next student
    resultForm.reset();
    subjectsContainer.innerHTML = "";
    addSubjectRow();
});
// Start the app
loadStudents();
addSubjectRow();
