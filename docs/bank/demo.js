"use strict";

const projects = [
  {
    "name": "디지털 교육 사업",
    "budget": 12000000,
    "expenses": [
      {"id": "workshop", "date": "2026-10-15", "name": "워크숍 교재 구입", "amount": 240000, "item": "교재비", "degree": 1},
      {"id": "instructor", "date": "2026-10-08", "name": "실습 강사비", "amount": 1760000, "item": "강사비", "degree": 1},
      {"id": "equipment", "date": "2026-10-02", "name": "교육 장비 대여", "amount": 2800000, "item": "장비 대여비", "degree": 1}
    ]
  },
  {
    "name": "지역 협력 사업",
    "budget": 8000000,
    "expenses": [
      {"id": "venue", "date": "2026-10-13", "name": "교류 행사 장소 대관", "amount": 1200000, "item": "대관료", "degree": 1},
      {"id": "materials", "date": "2026-10-05", "name": "행사 운영비", "amount": 1600000, "item": "행사 운영비", "degree": 1}
    ]
  },
  {
    "name": "청년 역량 강화 사업",
    "budget": 8000000,
    "expenses": [
      {"id": "mentoring", "date": "2026-10-16", "name": "멘토링 운영비", "amount": 1400000, "item": "멘토링비", "degree": 1},
      {"id": "training", "date": "2026-10-09", "name": "직무 프로그램 운영비", "amount": 2600000, "item": "교육 운영비", "degree": 1}
    ]
  }
];

const number = new Intl.NumberFormat("ko-KR");
const won = amount => number.format(amount) + "원";
const spent = project => project.expenses.reduce((total, expense) => total + expense.amount, 0);
const get = id => document.getElementById(id);
const projectButtons = [];
let activeExpenseButton;
let currentEvidence;

function showProject(project, selectedButton) {
  projectButtons.forEach(button => button.setAttribute("aria-pressed", String(button === selectedButton)));
  get("expense-title").textContent = project.name + " 지출 내역";
  get("evidence").hidden = true;
  activeExpenseButton = undefined;
  currentEvidence = undefined;
  const rows = project.expenses.map(expense => {
    const row = document.createElement("tr");
    row.insertCell().textContent = expense.date;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "expense-button";
    button.textContent = expense.name;
    button.setAttribute("aria-controls", "evidence");
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", () => showExpense(project, expense, button));
    row.insertCell().append(button);
    row.insertCell().textContent = won(expense.amount);
    return row;
  });
  get("expenses").replaceChildren(...rows);
}

function showExpense(project, expense, button) {
  activeExpenseButton?.setAttribute("aria-expanded", "false");
  activeExpenseButton = button;
  button.setAttribute("aria-expanded", "true");

  const degree = String(expense.degree).padStart(2, "0");
  const generatedStem = [project.name, degree + "-" + expense.item, won(expense.amount), expense.name].join("_");
  const fileName = generatedStem + ".pdf";
  currentEvidence = {
    purpose: generatedStem,
    folderFiles: [fileName]
  };
  get("evidence-title").textContent = expense.name;
  get("evidence-amount").textContent = won(expense.amount);
  get("generated-name").textContent = fileName;
  get("receipt-name").textContent = fileName;
  get("purpose").textContent = currentEvidence.purpose;
  const receipt = get("receipt-link");
  receipt.href = "samples/" + expense.id + ".pdf";
  receipt.download = fileName;
  get("missing-file").checked = false;
  get("evidence").hidden = false;
  updateCheckScenario();
  get("evidence-title").focus({preventScroll: true});
  get("evidence").scrollIntoView({block: "start"});
}

function updateCheckScenario() {
  const files = get("missing-file").checked ? [] : currentEvidence.folderFiles;
  get("check-file").textContent = files[0] ?? "폴더에 PDF 없음";
  const result = get("check-result");
  result.textContent = "";
  delete result.dataset.status;
}

function checkEvidence() {
  const files = get("missing-file").checked ? [] : currentEvidence.folderFiles;
  const expectedName = currentEvidence.purpose + ".pdf";
  const matched = files.includes(expectedName);
  const result = get("check-result");
  result.dataset.status = matched ? "matched" : "missing";
  result.textContent = matched
    ? "일치 · 집행용도와 같은 이름의 PDF를 찾았습니다."
    : "파일 누락 · 집행용도와 같은 이름의 PDF가 없습니다.";
}

const totalBudget = projects.reduce((total, project) => total + project.budget, 0);
const totalSpent = projects.reduce((total, project) => total + spent(project), 0);
get("total-budget").textContent = won(totalBudget);
get("total-spent").textContent = won(totalSpent);
get("total-balance").textContent = won(totalBudget - totalSpent);

for (const project of projects) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "project-button";
  button.setAttribute("aria-controls", "expense-panel");
  const name = document.createElement("strong");
  name.textContent = project.name;
  const meter = document.createElement("div");
  meter.className = "meter";
  meter.setAttribute("aria-hidden", "true");
  const bar = document.createElement("span");
  const spentAmount = spent(project);
  bar.style.setProperty("--fill", (spentAmount / project.budget * 100) + "%");
  meter.append(bar);
  const detail = document.createElement("span");
  detail.className = "project-data";
  detail.textContent = "잔액 " + won(project.budget - spentAmount) + " / 예산 " + won(project.budget);
  button.append(name, meter, detail);
  button.addEventListener("click", () => showProject(project, button));
  projectButtons.push(button);
  get("project-list").append(button);
}
function openEvidenceFromLink() {
  if (window.location.hash !== "#evidence") return;
  showProject(projects[0], projectButtons[0]);
  get("expenses").querySelector("button").click();
}

showProject(projects[0], projectButtons[0]);
get("missing-file").addEventListener("change", updateCheckScenario);
get("check-evidence").addEventListener("click", checkEvidence);
window.addEventListener("hashchange", openEvidenceFromLink);
openEvidenceFromLink();
