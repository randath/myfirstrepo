const STORAGE_KEY = "habits";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadHabits() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHabits(habits) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function countToday(habit) {
  return habit.history[todayKey()] || 0;
}

function countTotal(habit) {
  return Object.values(habit.history).reduce((sum, n) => sum + n, 0);
}

function render() {
  const habits = loadHabits();
  const list = document.getElementById("habit-list");
  const empty = document.getElementById("empty-state");

  list.innerHTML = "";
  empty.classList.toggle("hidden", habits.length > 0);

  habits.forEach((habit) => {
    const li = document.createElement("li");
    li.className = "habit-card";
    li.innerHTML = `
      <div class="habit-info">
        <div class="habit-name">${escapeHtml(habit.name)}</div>
        <div class="habit-meta">${countTotal(habit)} au total</div>
      </div>
      <div class="habit-actions">
        <button class="delete-btn" data-action="delete" data-id="${habit.id}" aria-label="Supprimer">✕</button>
        <span class="count-btn today-count">${countToday(habit)}</span>
        <button class="count-btn plus" data-action="increment" data-id="${habit.id}" aria-label="Ajouter">+</button>
      </div>
    `;
    list.appendChild(li);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function addHabit(name) {
  const habits = loadHabits();
  habits.push({ id: crypto.randomUUID(), name, history: {} });
  saveHabits(habits);
  render();
}

function incrementHabit(id) {
  const habits = loadHabits();
  const habit = habits.find((h) => h.id === id);
  if (!habit) return;
  const key = todayKey();
  habit.history[key] = (habit.history[key] || 0) + 1;
  saveHabits(habits);
  render();
}

function deleteHabit(id) {
  const habits = loadHabits().filter((h) => h.id !== id);
  saveHabits(habits);
  render();
}

document.getElementById("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("habit-name");
  const name = input.value.trim();
  if (!name) return;
  addHabit(name);
  input.value = "";
});

document.getElementById("habit-list").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (action === "increment") incrementHabit(id);
  if (action === "delete") deleteHabit(id);
});

document.getElementById("today-label").textContent = new Date().toLocaleDateString("fr-BE", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

render();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}
