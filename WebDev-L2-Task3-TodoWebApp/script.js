"use strict";

const STORAGE_KEY = "daylist.tasks";
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const formMessage = document.querySelector("#form-message");
const pendingList = document.querySelector("#pending-list");
const completedList = document.querySelector("#completed-list");
const pendingCount = document.querySelector("#pending-count");
const completedCount = document.querySelector("#completed-count");
const pendingEmpty = document.querySelector("#pending-empty");
const completedEmpty = document.querySelector("#completed-empty");
const todayLabel = document.querySelector("#today-label");

let tasks = loadTasks();

todayLabel.textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric"
}).format(new Date());

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (!text) {
    formMessage.textContent = "Type a task before adding it.";
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: createTaskId(),
    text,
    createdAt: new Date().toISOString(),
    completedAt: null
  });
  taskInput.value = "";
  formMessage.textContent = "";
  saveAndRender();
  taskInput.focus();
});

function createTaskId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadTasks() {
  try {
    const storedTasks = localStorage.getItem(STORAGE_KEY);
    if (!storedTasks) return [];

    const parsedTasks = JSON.parse(storedTasks);
    if (!Array.isArray(parsedTasks)) throw new Error("Stored task data is not a list.");

    return parsedTasks.filter((task) =>
      task &&
      typeof task.id === "string" &&
      typeof task.text === "string" &&
      typeof task.createdAt === "string" &&
      (task.completedAt === null || typeof task.completedAt === "string")
    );
  } catch (error) {
    console.error("Could not load saved tasks.", error);
    formMessage.textContent = "Saved tasks could not be loaded. You can still add new tasks.";
    return [];
  }
}

function saveAndRender() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    formMessage.textContent = "";
  } catch (error) {
    console.error("Could not save tasks.", error);
    formMessage.textContent = "Tasks are visible, but could not be saved in this browser.";
  }
  renderTasks();
}

function renderTasks() {
  pendingList.replaceChildren();
  completedList.replaceChildren();

  const pendingTasks = tasks.filter((task) => !task.completedAt);
  const completedTasks = tasks.filter((task) => task.completedAt);

  pendingTasks.forEach((task) => pendingList.append(createTaskElement(task, false)));
  completedTasks.forEach((task) => completedList.append(createTaskElement(task, true)));

  pendingCount.textContent = `${pendingTasks.length} pending`;
  completedCount.textContent = `${completedTasks.length} completed`;
  pendingEmpty.hidden = pendingTasks.length > 0;
  completedEmpty.hidden = completedTasks.length > 0;
}

function createTaskElement(task, isCompleted) {
  const item = document.createElement("li");
  item.className = `task-item${isCompleted ? " is-completed" : ""}`;
  item.dataset.taskId = task.id;

  const row = document.createElement("div");
  row.className = "task-row";

  const text = document.createElement("span");
  text.className = "task-copy";
  text.textContent = task.text;

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const toggleButton = createButton(
    isCompleted ? "↶" : "✓",
    isCompleted ? "Move to pending" : "Mark complete",
    "toggle-button",
    () => toggleTask(task.id)
  );
  const editButton = createButton("✎", "Edit task", "edit-button", () => beginEditing(item, task));
  const deleteButton = createButton("×", "Delete task", "delete-button", () => deleteTask(task.id));

  actions.append(toggleButton, editButton, deleteButton);
  row.append(text, actions);
  item.append(row);

  const meta = document.createElement("p");
  meta.className = "task-meta";
  meta.textContent = isCompleted
    ? `Added ${formatTimestamp(task.createdAt)} · Completed ${formatTimestamp(task.completedAt)}`
    : `Added ${formatTimestamp(task.createdAt)}`;
  item.append(meta);

  return item;
}

function createButton(label, accessibleName, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `icon-button ${className}`;
  button.textContent = label;
  button.setAttribute("aria-label", accessibleName);
  button.addEventListener("click", onClick);
  return button;
}

function formatTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "at an unknown time";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function toggleTask(taskId) {
  tasks = tasks.map((task) =>
    task.id === taskId
      ? { ...task, completedAt: task.completedAt ? null : new Date().toISOString() }
      : task
  );
  saveAndRender();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveAndRender();
}

function beginEditing(item, task) {
  const form = document.createElement("form");
  form.className = "edit-form";

  const input = document.createElement("input");
  input.className = "edit-input";
  input.type = "text";
  input.maxLength = 200;
  input.value = task.text;
  input.setAttribute("aria-label", "Edit task text");
  input.required = true;

  const actions = document.createElement("div");
  actions.className = "edit-actions";
  const cancelButton = document.createElement("button");
  cancelButton.className = "small-button";
  cancelButton.type = "button";
  cancelButton.textContent = "Cancel";
  cancelButton.addEventListener("click", renderTasks);

  const saveButton = document.createElement("button");
  saveButton.className = "small-button save-button";
  saveButton.type = "submit";
  saveButton.textContent = "Save";

  actions.append(cancelButton, saveButton);
  form.append(input, actions);
  item.replaceChildren(form);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
      input.setCustomValidity("Task text cannot be empty.");
      input.reportValidity();
      input.addEventListener("input", () => input.setCustomValidity(""), { once: true });
      return;
    }

    tasks = tasks.map((currentTask) =>
      currentTask.id === task.id ? { ...currentTask, text } : currentTask
    );
    saveAndRender();
  });

  input.focus();
  input.select();
}

renderTasks();