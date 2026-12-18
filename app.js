
// Workspace production dashboard
// Data source: data/work-items.json and data/people-and-clients.json

const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

const PRIORITY_ORDER = {
  urgent: 0,
  high: 1,
  normal: 2,
  low: 3,
};

let allItems = [];
let today = "";
let peopleMap = {};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function formatDue(isoDate) {
  const [, month, day] = isoDate.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

function getOwnerDetails(initials) {
  const person = peopleMap[initials];

  if (!person) {
    return {
      initials,
      name: initials,
      role: "Team member",
    };
  }

  return {
    initials,
    name: person.name,
    role: person.role,
  };
}

function renderOwners(owners) {
  return owners.map((initials) => {
    const owner = getOwnerDetails(initials);

    return `
      <span class="owner-person" title="${escapeHtml(owner.name)} — ${escapeHtml(owner.role)}">
        <span class="owner-initials">${escapeHtml(initials)}</span>
        <span class="owner-name">${escapeHtml(owner.name)}</span>
      </span>
    `;
  }).join("");
}

function isOverdue(item) {
  return item.status !== "done" && item.due < today;
}

function renderRow(item) {
  const overdue = isOverdue(item);
  const done = item.status === "done";

  return `
    <tr class="${done ? "is-done" : ""} ${overdue ? "row-overdue" : ""}">
      <td class="id">${escapeHtml(item.id)}</td>

      <td class="title">
        ${escapeHtml(item.title)}
        ${overdue ? '<span class="overdue-label">Overdue</span>' : ""}
      </td>

      <td class="client-brand">
        <span class="client">${escapeHtml(item.client)}</span>
        <span class="brand-cell">${escapeHtml(item.brand)}</span>
      </td>

      <td class="type">${escapeHtml(item.type)}</td>

      <td>
        <span class="status status-${escapeHtml(item.status)}">
          ${escapeHtml(STATUS_LABELS[item.status] || item.status)}
        </span>
      </td>

      <td>
        <span class="priority priority-${escapeHtml(item.priority)}">
          ${escapeHtml(item.priority)}
        </span>
      </td>

      <td class="owners">${renderOwners(item.owners)}</td>

      <td class="due ${overdue ? "is-overdue" : ""}">
        ${formatDue(item.due)}
      </td>
    </tr>
  `;
}

function renderAttentionItem(item, type) {
  const overdue = isOverdue(item);

  const owners = item.owners.map((initials) => {
    const owner = getOwnerDetails(initials);
    return `${owner.name} (${initials})`;
  }).join(", ");

  let note = "";

  if (type === "blocked") {
    note = `Owner: ${owners}`;
  } else if (overdue) {
    note = `Overdue · ${owners}`;
  } else {
    note = `${item.priority} priority · ${owners}`;
  }

  return `
    <div class="attention-item">
      <div class="attention-item-main">
        <span class="attention-id">${escapeHtml(item.id)}</span>
        <span class="attention-title">${escapeHtml(item.title)}</span>
        <span class="attention-client">${escapeHtml(item.client)} · ${escapeHtml(item.brand)}</span>
        <span class="attention-note">${escapeHtml(note)}</span>
      </div>

      <div class="attention-item-side">
        <span class="attention-status ${type === "blocked" ? "is-blocked" : overdue ? "is-overdue" : ""}">
          ${type === "blocked" ? "Blocked" : overdue ? "Overdue" : escapeHtml(item.priority)}
        </span>
        <span class="attention-due">${formatDue(item.due)}</span>
      </div>
    </div>
  `;
}

function renderSummary() {
  const overdueItems = allItems.filter(isOverdue);
  const blockedItems = allItems.filter((item) => item.status === "blocked");
  const dueTodayItems = allItems.filter(
    (item) => item.status !== "done" && item.due === today
  );
  const progressItems = allItems.filter(
    (item) => item.status === "in_progress"
  );

  document.getElementById("overdue-count").textContent = overdueItems.length;
  document.getElementById("blocked-count").textContent = blockedItems.length;
  document.getElementById("due-today-count").textContent = dueTodayItems.length;
  document.getElementById("progress-count").textContent = progressItems.length;

  document.getElementById("blocked-panel-count").textContent = blockedItems.length;

  document.getElementById("today-label").textContent =
    `Today · ${formatDue(today)}`;

  document.getElementById("subtitle").textContent =
    `${allItems.length} jobs across ${new Set(allItems.map((item) => item.client)).size} clients`;

  const blockedList = document.getElementById("blocked-list");

  if (blockedItems.length === 0) {
    blockedList.innerHTML = '<p class="panel-empty">Nothing is blocked right now.</p>';
  } else {
    blockedList.innerHTML = blockedItems
      .slice()
      .sort((a, b) => a.due.localeCompare(b.due))
      .map((item) => renderAttentionItem(item, "blocked"))
      .join("");
  }

  const priorityItems = allItems
    .filter((item) => item.status !== "done" && item.status !== "blocked")
    .sort((a, b) => {
      const overdueDifference = Number(isOverdue(b)) - Number(isOverdue(a));

      if (overdueDifference !== 0) {
        return overdueDifference;
      }

      const priorityDifference =
        PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];

      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      return a.due.localeCompare(b.due);
    });

  const topPriorityItems = priorityItems.slice(0, 5);

  document.getElementById("priority-panel-count").textContent =
    topPriorityItems.length;

  const priorityList = document.getElementById("priority-list");

  if (topPriorityItems.length === 0) {
    priorityList.innerHTML = '<p class="panel-empty">No active work needs attention.</p>';
  } else {
    priorityList.innerHTML = topPriorityItems
      .map((item) => renderAttentionItem(item, "priority"))
      .join("");
  }
}

function renderClientNavigation(clients) {
  const clientLinks = document.getElementById("client-links");

  clientLinks.innerHTML = clients.map((client) => `
    <a class="nav-link client-nav-link" href="#" data-client="${escapeHtml(client)}">
      ${escapeHtml(client)}
    </a>
  `).join("");

  const clientFilter = document.getElementById("client-filter");

  clientFilter.innerHTML = `
    <option value="">All clients</option>
    ${clients.map((client) => `
      <option value="${escapeHtml(client)}">${escapeHtml(client)}</option>
    `).join("")}
  `;
}

function getFilteredItems() {
  const searchTerm = document
    .getElementById("search-input")
    .value.trim()
    .toLowerCase();

  const clientValue = document.getElementById("client-filter").value;
  const statusValue = document.getElementById("status-filter").value;
  const priorityValue = document.getElementById("priority-filter").value;

  return allItems.filter((item) => {
    const ownerText = item.owners.map((initials) => {
      const owner = getOwnerDetails(initials);
      return `${initials} ${owner.name} ${owner.role}`;
    }).join(" ");

    const searchableText = [
      item.id,
      item.title,
      item.client,
      item.brand,
      item.type,
      item.status,
      item.priority,
      ownerText,
    ].join(" ").toLowerCase();

    const matchesSearch =
      !searchTerm || searchableText.includes(searchTerm);

    const matchesClient =
      !clientValue || item.client === clientValue;

    const matchesStatus =
      !statusValue || item.status === statusValue;

    const matchesPriority =
      !priorityValue || item.priority === priorityValue;

    return (
      matchesSearch &&
      matchesClient &&
      matchesStatus &&
      matchesPriority
    );
  });
}

function renderTable() {
  const filteredItems = getFilteredItems();

  document.getElementById("rows").innerHTML =
    filteredItems.map(renderRow).join("");

  document.getElementById("work-count").textContent =
    `Showing ${filteredItems.length} of ${allItems.length} jobs`;

  document.getElementById("footer-count").textContent =
    `${allItems.length} total jobs`;

  document.getElementById("empty-state").hidden =
    filteredItems.length !== 0;

  document.querySelector(".work-table").hidden =
    filteredItems.length === 0;
}

function clearFilters() {
  document.getElementById("search-input").value = "";
  document.getElementById("client-filter").value = "";
  document.getElementById("status-filter").value = "";
  document.getElementById("priority-filter").value = "";

  document.querySelectorAll(".client-nav-link").forEach((link) => {
    link.classList.remove("is-active");
  });

  renderTable();
}

function setupFilters() {
  document.getElementById("search-input").addEventListener("input", renderTable);

  document.getElementById("client-filter").addEventListener("change", () => {
    document.querySelectorAll(".client-nav-link").forEach((link) => {
      link.classList.toggle(
        "is-active",
        link.dataset.client === document.getElementById("client-filter").value
      );
    });

    renderTable();
  });

  document.getElementById("status-filter").addEventListener("change", renderTable);
  document.getElementById("priority-filter").addEventListener("change", renderTable);

  document.getElementById("clear-filters").addEventListener("click", clearFilters);
  document.getElementById("empty-clear-filters").addEventListener("click", clearFilters);

  document.getElementById("client-links").addEventListener("click", (event) => {
    const link = event.target.closest(".client-nav-link");

    if (!link) return;

    event.preventDefault();

    document.getElementById("client-filter").value = link.dataset.client;

    document.querySelectorAll(".client-nav-link").forEach((item) => {
      item.classList.toggle("is-active", item === link);
    });

    renderTable();
  });
}

function setupTheme() {
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const themeLabel = document.getElementById("theme-label");

  let savedTheme = "light";

  try {
    savedTheme = localStorage.getItem("workspace-theme") || "light";
  } catch (error) {
    savedTheme = "light";
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;

    themeIcon.textContent = theme === "dark" ? "☀" : "☾";
    themeLabel.textContent = theme === "dark" ? "Light mode" : "Dark mode";

    try {
      localStorage.setItem("workspace-theme", theme);
    } catch (error) {
      // Theme still works if browser storage is unavailable.
    }
  }

  applyTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.dataset.theme;
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });
}

async function main() {
  try {
    const [workResponse, peopleResponse] = await Promise.all([
      fetch("data/work-items.json"),
      fetch("data/people-and-clients.json"),
    ]);

    if (!workResponse.ok || !peopleResponse.ok) {
      throw new Error("Could not load project data files.");
    }

    const workData = await workResponse.json();
    const peopleData = await peopleResponse.json();

    today = workData.today;

    peopleMap = Object.fromEntries(
      peopleData.people.map((person) => [person.initials, person])
    );

    allItems = workData.items;

    // Test mode: add copies to simulate the required 250-item state.
    const params = new URLSearchParams(window.location.search);

    if (params.get("load") === "5x") {
      const originalItems = allItems;

      allItems = Array.from({ length: 5 }, (_, copyIndex) =>
        originalItems.map((item) => ({
          ...item,
          id: copyIndex === 0
            ? item.id
            : `${item.id}-copy${copyIndex + 1}`,
          owners: [...item.owners],
        }))
      ).flat();
    }

    const clients = [...new Set(allItems.map((item) => item.client))].sort();

    renderClientNavigation(clients);
    renderSummary();
    setupFilters();
    setupTheme();
    renderTable();

  } catch (error) {
    console.error("Workspace loading error:", error);

    document.getElementById("subtitle").textContent =
      "Could not load work data. Please check the data folder and refresh the page.";
  }
}

main();
