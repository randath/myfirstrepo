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

function dateKeyDaysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function currentStreak(habit) {
  let streak = 0;
  for (let i = 0; ; i++) {
    const key = dateKeyDaysAgo(i);
    if ((habit.history[key] || 0) > 0) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

function last7Days(habit) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const key = dateKeyDaysAgo(i);
    const date = new Date(key);
    days.push({
      count: habit.history[key] || 0,
      label: date.toLocaleDateString("fr-BE", { weekday: "narrow" }),
    });
  }
  return days;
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

function renderStats() {
  const habits = loadHabits();
  const list = document.getElementById("stats-list");
  const empty = document.getElementById("stats-empty-state");

  list.innerHTML = "";
  empty.classList.toggle("hidden", habits.length > 0);

  habits.forEach((habit) => {
    const days = last7Days(habit);
    const max = Math.max(1, ...days.map((d) => d.count));

    const li = document.createElement("li");
    li.className = "stat-card";
    li.innerHTML = `
      <div class="habit-name">${escapeHtml(habit.name)}</div>
      <div class="stat-numbers">
        <div class="stat-item">
          <span class="stat-value">${countTotal(habit)}</span>
          <span class="stat-label">Total</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">${currentStreak(habit)}</span>
          <span class="stat-label">Jours de suite</span>
        </div>
      </div>
      <div class="chart">
        ${days
          .map(
            (d) => `
          <div class="chart-bar ${d.count > 0 ? "has-count" : ""}">
            <div class="bar" style="height: ${(d.count / max) * 100}%"></div>
            <span class="day-label">${d.label}</span>
          </div>
        `
          )
          .join("")}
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
  renderAll();
}

function incrementHabit(id) {
  const habits = loadHabits();
  const habit = habits.find((h) => h.id === id);
  if (!habit) return;
  const key = todayKey();
  habit.history[key] = (habit.history[key] || 0) + 1;
  saveHabits(habits);
  renderAll();
}

function deleteHabit(id) {
  const habits = loadHabits().filter((h) => h.id !== id);
  saveHabits(habits);
  renderAll();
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

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const view = tab.dataset.view;
    document.getElementById("view-today").classList.toggle("hidden", view !== "today");
    document.getElementById("view-stats").classList.toggle("hidden", view !== "stats");
    if (view === "stats") renderStats();
  });
});

document.getElementById("today-label").textContent = new Date().toLocaleDateString("fr-BE", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

function renderAll() {
  render();
  renderStats();
}

renderAll();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}
