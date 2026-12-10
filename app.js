// UI wiring. Depends on globals from estimator.js.

const STORAGE_KEY = "task-estimator.tasks";

const form = document.getElementById("add-form");
const nameInput = document.getElementById("task-name");
const quartersInput = document.getElementById("task-quarters");
const preview = document.getElementById("estimate-preview");
const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const totalDays = document.getElementById("total-days");
const totalSp = document.getElementById("total-sp");

function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === null ? [] : parseStoredTasks(stored);
}

let tasks = loadTasks();

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function dayLabel(quarters) {
  return `${formatDays(quarters)} ${quarters <= 4 ? "day" : "days"}`;
}

function readQuarters(input) {
  return Number(input.value);
}

function renderPreview() {
  const quarters = readQuarters(quartersInput);
  preview.textContent = Number.isInteger(quarters) && quarters >= 1
    ? `= ${dayLabel(quarters)} = ${quartersToSp(quarters)} SP`
    : "";
}

function renderRow(task, index) {
  const row = document.createElement("li");
  row.className = "task-row";

  const name = document.createElement("input");
  name.type = "text";
  name.value = task.name;
  name.className = "row-name";
  name.setAttribute("aria-label", "Task name");
  name.addEventListener("change", () => {
    const value = name.value.trim();
    if (value === "") { name.value = task.name; return; }
    tasks[index].name = value;
    save();
  });

  const quarters = document.createElement("input");
  quarters.type = "number";
  quarters.min = "1";
  quarters.step = "1";
  quarters.value = String(task.quarters);
  quarters.className = "row-quarters";
  quarters.setAttribute("aria-label", "Estimate in quarter-days");
  quarters.addEventListener("change", () => {
    const value = readQuarters(quarters);
    if (!Number.isInteger(value) || value < 1) { quarters.value = String(task.quarters); return; }
    tasks[index].quarters = value;
    save();
    render();
  });

  const unit = document.createElement("span");
  unit.className = "unit";
  unit.textContent = "/4";

  const result = document.createElement("span");
  result.className = "row-result";
  result.textContent = `${dayLabel(task.quarters)} · ${quartersToSp(task.quarters)} SP`;

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove";
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", `Remove ${task.name}`);
  remove.addEventListener("click", () => {
    tasks.splice(index, 1);
    save();
    render();
  });

  row.append(name, quarters, unit, result, remove);
  return row;
}

function render() {
  list.replaceChildren(...tasks.map(renderRow));
  emptyState.hidden = tasks.length > 0;
  const total = totals(tasks);
  totalDays.textContent = String(total.days);
  totalSp.textContent = String(total.sp);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const quarters = readQuarters(quartersInput);
  if (name === "" || !form.checkValidity()) return;
  tasks.push({ name, quarters });
  save();
  render();
  form.reset();
  renderPreview();
  nameInput.focus();
});

quartersInput.addEventListener("input", renderPreview);

render();
renderPreview();
