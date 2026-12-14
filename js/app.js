const STORAGE_KEY = "jeremie-manager-data-v1";
const defaultData = { transactions: [], tasks: [], notes: [] };
let data = loadData();

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved && Array.isArray(saved.transactions) && Array.isArray(saved.tasks) && Array.isArray(saved.notes) ? saved : structuredClone(defaultData);
  } catch { return { transactions: [], tasks: [], notes: [] }; }
}
function saveData() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch { alert("Impossible d'enregistrer les données. Vérifie l'espace disponible."); }
}
function money(value) {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(value) + " FC";
}
function safeText(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
function dateLabel(value) {
  return new Date(value).toLocaleDateString("fr-FR", { day:"2-digit", month:"short", year:"numeric" });
}
function render() {
  const incomes = data.transactions.filter(x => x.type === "income").reduce((s,x) => s + x.amount, 0);
  const expenses = data.transactions.filter(x => x.type === "expense").reduce((s,x) => s + x.amount, 0);
  document.getElementById("balance").textContent = money(incomes-expenses);
  document.getElementById("income").textContent = money(incomes);
  document.getElementById("expense").textContent = money(expenses);
  document.getElementById("taskCount").textContent = data.tasks.filter(x => !x.done).length;

  const tx = document.getElementById("transactionList");
  tx.className = "item-list" + (data.transactions.length ? "" : " empty-state");
  tx.innerHTML = data.transactions.length ? [...data.transactions].reverse().map(x => `
    <article class="entry">
      <div class="entry-main"><div class="entry-title">${safeText(x.description)}</div><div class="entry-meta">${x.type === "income" ? "Revenu" : "Dépense"} · ${dateLabel(x.date)}</div></div>
      <span class="entry-amount ${x.type}">${x.type === "income" ? "+" : "−"} ${money(x.amount)}</span>
      <button class="delete-button" data-delete-tx="${x.id}" aria-label="Supprimer">×</button>
    </article>`).join("") : "Aucune opération pour le moment.";

  const tasks = document.getElementById("taskList");
  tasks.className = "item-list" + (data.tasks.length ? "" : " empty-state");
  tasks.innerHTML = data.tasks.length ? data.tasks.map(x => `
    <article class="entry task-entry ${x.done ? "done" : ""}">
      <input type="checkbox" data-toggle-task="${x.id}" ${x.done ? "checked" : ""} aria-label="Marquer comme terminée">
      <div class="entry-main"><div class="entry-title">${safeText(x.title)}</div><div class="entry-meta">Ajoutée le ${dateLabel(x.date)}</div></div>
      <button class="delete-button" data-delete-task="${x.id}" aria-label="Supprimer">×</button>
    </article>`).join("") : "Aucune tâche enregistrée.";

  const notes = document.getElementById("noteList");
  notes.className = "item-list" + (data.notes.length ? "" : " empty-state");
  notes.innerHTML = data.notes.length ? [...data.notes].reverse().map(x => `
    <article class="entry note-entry"><div class="entry-main"><div class="entry-title">${safeText(x.title)}</div><div class="entry-meta">${dateLabel(x.date)}</div><div class="note-content">${safeText(x.content)}</div></div><button class="delete-button" data-delete-note="${x.id}" aria-label="Supprimer">×</button></article>`).join("") : "Aucune note enregistrée.";
}
document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x === button));
  document.querySelectorAll(".panel").forEach(x => x.classList.remove("active"));
  document.getElementById(button.dataset.tab + "Panel").classList.add("active");
}));
document.getElementById("transactionForm").addEventListener("submit", event => {
  event.preventDefault();
  const amount = Number(document.getElementById("transactionAmount").value);
  const description = document.getElementById("transactionDescription").value.trim();
  if (!Number.isFinite(amount) || amount <= 0 || !description) return;
  data.transactions.push({ id: crypto.randomUUID(), type: document.getElementById("transactionType").value, amount, description, date: new Date().toISOString() });
  saveData(); event.target.reset(); render();
});
document.getElementById("taskForm").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("taskInput");
  const title = input.value.trim(); if (!title) return;
  data.tasks.push({ id: crypto.randomUUID(), title, done: false, date: new Date().toISOString() });
  saveData(); input.value = ""; render();
});
document.getElementById("noteForm").addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("noteTitle").value.trim();
  const content = document.getElementById("noteContent").value.trim(); if (!title || !content) return;
  data.notes.push({ id: crypto.randomUUID(), title, content, date: new Date().toISOString() });
  saveData(); event.target.reset(); render();
});
document.addEventListener("click", event => {
  const b = event.target.closest("button"); if (!b) return;
  if (b.dataset.deleteTx) data.transactions = data.transactions.filter(x => x.id !== b.dataset.deleteTx);
  if (b.dataset.deleteTask) data.tasks = data.tasks.filter(x => x.id !== b.dataset.deleteTask);
  if (b.dataset.deleteNote) data.notes = data.notes.filter(x => x.id !== b.dataset.deleteNote);
  if (b.dataset.deleteTx || b.dataset.deleteTask || b.dataset.deleteNote) { saveData(); render(); }
});
document.addEventListener("change", event => {
  if (event.target.matches("[data-toggle-task]")) {
    const task = data.tasks.find(x => x.id === event.target.dataset.toggleTask);
    if (task) { task.done = event.target.checked; saveData(); render(); }
  }
});
document.getElementById("clearTransactions").addEventListener("click", () => {
  if (data.transactions.length && confirm("Effacer toutes les opérations financières ?")) { data.transactions = []; saveData(); render(); }
});
document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type:"application/json" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = "jeremie-manager-sauvegarde.json"; a.click(); URL.revokeObjectURL(url);
});
document.getElementById("todayLabel").textContent = new Date().toLocaleDateString("fr-FR", { weekday:"long", day:"numeric", month:"long", year:"numeric" }).toUpperCase();
document.getElementById("year").textContent = new Date().getFullYear();
render();
