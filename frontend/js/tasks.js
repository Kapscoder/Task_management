import { apiRequest } from "./api.js";
import { showMessage, escapeHtml, withButtonLoading } from "./ui.js";

const taskForm = document.getElementById("task-form");
const formTitle = document.getElementById("form-title");
const submitTaskBtn = document.getElementById("submit-task-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const editTaskId = document.getElementById("edit-task-id");

const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const searchInput = document.getElementById("search-input");
const filterStatus = document.getElementById("filter-status");
const filterPriority = document.getElementById("filter-priority");

const statTotal = document.getElementById("stat-total");
const statPending = document.getElementById("stat-pending");
const statProgress = document.getElementById("stat-progress");
const statCompleted = document.getElementById("stat-completed");

const PRIORITY_BADGE = {
  high: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  medium: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  low: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
};

const STATUS_BADGE = {
  pending: "bg-slate-100 text-slate-700",
  "in-progress": "bg-indigo-50 text-indigo-700",
  completed: "bg-emerald-50 text-emerald-700",
};

let allTasks = [];

export const resetTaskForm = () => {
  taskForm.reset();
  editTaskId.value = "";
  formTitle.textContent = "New Task";
  submitTaskBtn.textContent = "Add Task";
  cancelEditBtn.classList.add("hidden");
};

const startEditTask = (task) => {
  editTaskId.value = task._id;
  document.getElementById("task-title").value = task.title;
  document.getElementById("task-desc").value = task.description || "";
  document.getElementById("task-priority").value = task.priority;
  document.getElementById("task-status").value = task.status;
  document.getElementById("task-due").value = task.dueDate
    ? new Date(task.dueDate).toISOString().split("T")[0]
    : "";

  formTitle.textContent = "Edit Task";
  submitTaskBtn.textContent = "Save Changes";
  cancelEditBtn.classList.remove("hidden");
  document.getElementById("task-title").focus();
};

const updateStats = (tasks) => {
  statTotal.textContent = tasks.length;
  statPending.textContent = tasks.filter((t) => t.status === "pending").length;
  statProgress.textContent = tasks.filter((t) => t.status === "in-progress").length;
  statCompleted.textContent = tasks.filter((t) => t.status === "completed").length;
};

const renderTaskCard = (task, todayStr) => {
  const dueStr = task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "";
  const dueLabel = dueStr ? new Date(`${dueStr}T00:00:00`).toLocaleDateString() : "";
  const isOverdue = Boolean(dueStr && dueStr < todayStr && task.status !== "completed");
  const isDone = task.status === "completed";

  return `
    <div class="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:shadow-sm sm:flex-row sm:items-start ${isDone ? "bg-slate-50/80" : "bg-white"}" data-id="${task._id}">
      <div class="space-y-1.5">
        <h3 class="text-base font-semibold ${isDone ? "text-slate-400 line-through" : "text-slate-900"}">
          ${escapeHtml(task.title)}
        </h3>
        ${task.description ? `<p class="text-sm text-slate-500">${escapeHtml(task.description)}</p>` : ""}
        <div class="flex flex-wrap gap-1.5 pt-1">
          <span class="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${PRIORITY_BADGE[task.priority] || ""}">
            ${task.priority}
          </span>
          <span class="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[task.status] || ""}">
            ${task.status}
          </span>
          ${
            dueLabel
              ? `<span class="rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isOverdue ? "bg-rose-100 text-rose-800" : "bg-slate-100 text-slate-600"
                }">${isOverdue ? "Overdue: " : "Due: "}${dueLabel}</span>`
              : ""
          }
        </div>
      </div>
      <div class="flex shrink-0 items-center justify-end gap-2">
        <select class="status-select rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500" data-id="${task._id}" aria-label="Change status">
          <option value="pending" ${task.status === "pending" ? "selected" : ""}>Pending</option>
          <option value="in-progress" ${task.status === "in-progress" ? "selected" : ""}>In Progress</option>
          <option value="completed" ${task.status === "completed" ? "selected" : ""}>Completed</option>
        </select>
        <button class="edit-btn rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200" data-id="${task._id}" type="button">
          Edit
        </button>
        <button class="delete-btn rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white" data-id="${task._id}" type="button">
          Delete
        </button>
      </div>
    </div>
  `;
};

const renderTasks = () => {
  const query = searchInput.value.trim().toLowerCase();
  const statusFilter = filterStatus.value;
  const priorityFilter = filterPriority.value;

  const filtered = allTasks.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false;
    if (priorityFilter && t.priority !== priorityFilter) return false;
    if (!query) return true;
    return (
      t.title.toLowerCase().includes(query) ||
      (t.description || "").toLowerCase().includes(query)
    );
  });

  taskCount.textContent = filtered.length;
  if (!filtered.length) {
    taskList.innerHTML = `
      <div class="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">
        No tasks match your filters. Create one on the left!
      </div>`;
    return;
  }

  const todayStr = new Date().toLocaleDateString("en-CA");
  taskList.innerHTML = filtered.map((task) => renderTaskCard(task, todayStr)).join("");
};

export const loadTasks = async () => {
  taskList.innerHTML = `
    <div class="rounded-xl border border-slate-200 px-4 py-10 text-center text-sm text-slate-400">
      Loading tasks...
    </div>`;
  try {
    const data = await apiRequest("/tasks");
    allTasks = data.tasks;
    updateStats(allTasks);
    renderTasks();
  } catch (err) {
    showMessage(err.message, "error");
    taskList.innerHTML = `
      <div class="rounded-xl border border-dashed border-rose-200 px-4 py-10 text-center text-sm text-rose-500">
        Failed to load tasks.
      </div>`;
  }
};

export const initTasks = () => {
  cancelEditBtn.addEventListener("click", resetTaskForm);

  taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const isEditing = Boolean(editTaskId.value);
    const payload = {
      title: document.getElementById("task-title").value,
      description: document.getElementById("task-desc").value,
      priority: document.getElementById("task-priority").value,
      status: document.getElementById("task-status").value,
      dueDate: document.getElementById("task-due").value || null,
    };

    await withButtonLoading(submitTaskBtn, "Saving...", async () => {
      try {
        if (isEditing) {
          await apiRequest(`/tasks/${editTaskId.value}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          });
          showMessage("Task updated");
        } else {
          await apiRequest("/tasks", {
            method: "POST",
            body: JSON.stringify({ ...payload, dueDate: payload.dueDate || undefined }),
          });
          showMessage("Task added");
        }
        resetTaskForm();
        loadTasks();
      } catch (err) {
        showMessage(err.message, "error");
      }
    });
  });

  taskList.addEventListener("change", async (e) => {
    if (!e.target.classList.contains("status-select")) return;
    try {
      await apiRequest(`/tasks/${e.target.dataset.id}`, {
        method: "PUT",
        body: JSON.stringify({ status: e.target.value }),
      });
      showMessage("Status updated");
      loadTasks();
    } catch (err) {
      showMessage(err.message, "error");
    }
  });

  taskList.addEventListener("click", async (e) => {
    const id = e.target.dataset.id;
    if (!id) return;

    if (e.target.classList.contains("edit-btn")) {
      const task = allTasks.find((t) => t._id === id);
      if (task) startEditTask(task);
      return;
    }

    if (e.target.classList.contains("delete-btn")) {
      if (!confirm("Delete this task?")) return;
      try {
        await apiRequest(`/tasks/${id}`, { method: "DELETE" });
        if (editTaskId.value === id) resetTaskForm();
        showMessage("Task deleted");
        loadTasks();
      } catch (err) {
        showMessage(err.message, "error");
      }
    }
  });

  searchInput.addEventListener("input", renderTasks);
  filterStatus.addEventListener("change", renderTasks);
  filterPriority.addEventListener("change", renderTasks);
};
