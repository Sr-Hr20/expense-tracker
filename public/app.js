const form = document.getElementById("expense-form");
const errorEl = document.getElementById("form-error");
const listEl = document.getElementById("expense-list");
const emptyState = document.getElementById("empty-state");
const totalAmountEl = document.getElementById("total-amount");
const categoryListEl = document.getElementById("category-list");

const euro = (value) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(value);

async function loadExpenses() {
  const [expenses, summary] = await Promise.all([
    fetch("/api/expenses").then((r) => r.json()),
    fetch("/api/expenses/summary").then((r) => r.json()),
  ]);

  renderExpenses(expenses);
  renderSummary(summary);
}

function renderSummary(summary) {
  totalAmountEl.textContent = euro(summary.total);
  categoryListEl.innerHTML = "";
  if (summary.byCategory.length === 0) {
    categoryListEl.innerHTML = "<li>Keine Daten</li>";
    return;
  }
  summary.byCategory.forEach(({ category, total }) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${category}</span><span>${euro(total)}</span>`;
    categoryListEl.appendChild(li);
  });
}

function renderExpenses(expenses) {
  listEl.innerHTML = "";
  emptyState.style.display = expenses.length === 0 ? "block" : "none";

  expenses.forEach((expense) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${expense.date}</td>
      <td>${escapeHtml(expense.description)}</td>
      <td>${escapeHtml(expense.category)}</td>
      <td>${euro(expense.amount)}</td>
      <td><button class="delete-btn" data-id="${expense.id}">Löschen</button></td>
    `;
    listEl.appendChild(tr);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorEl.textContent = "";

  const description = document.getElementById("description").value;
  const amount = parseFloat(document.getElementById("amount").value);
  const category = document.getElementById("category").value;

  const res = await fetch("/api/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description, amount, category }),
  });

  if (!res.ok) {
    const body = await res.json();
    errorEl.textContent = body.error || "Etwas ist schiefgelaufen.";
    return;
  }

  form.reset();
  loadExpenses();
});

listEl.addEventListener("click", async (e) => {
  if (!e.target.matches(".delete-btn")) return;
  const id = e.target.dataset.id;
  await fetch(`/api/expenses/${id}`, { method: "DELETE" });
  loadExpenses();
});

loadExpenses();
