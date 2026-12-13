const API_BASE = "/api";

const authSection = document.getElementById("auth-section");
const tasksSection = document.getElementById("tasks-section");
const userBar = document.getElementById("user-bar");
const userAvatarEl = document.getElementById("user-avatar");
const userNameEl = document.getElementById("user-name");
const messageEl = document.getElementById("message");

const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const logoutBtn = document.getElementById("logout-btn");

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

let allTasks = [];
let toastTimer = null;

const showMessage = (text, type = "success") => {
  messageEl.textContent = text;
  messageEl.className = `toast ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => messageEl.classList.add("hidden"), 3500);
};

const getToken = () => localStorage.getItem("token");

const apiRequest = async (path, options = {}) => {
  const token = getToken();
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

const switchAuthTab = (mode) => {
  const isLogin = mode === "login";
  tabLogin.classList.toggle("active", isLogin);
  tabRegister.classList.toggle("active", !isLogin);
  loginForm.classList.toggle("hidden", !isLogin);
  registerForm.classList.toggle("hidden", isLogin);
};

const resetTaskForm = () => {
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

const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const renderTasks = () => {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = allTasks.filter((t) => {
    if (!query) return true;
    return (
      t.title.toLowerCase().includes(query) ||
      (t.description || "").toLowerCase().includes(query)
    );
  });

  taskCount.textContent = filtered.length;
  if (!filtered.length) {
    taskList.innerHTML = `<div class="empty-state">No tasks match your filters. Create one on the left!</div>`;
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  taskList.innerHTML = filtered
    .map((task) => {
      const dueDateObj = task.dueDate ? new Date(task.dueDate) : null;
      const dueLabel = dueDateObj ? dueDateObj.toLocaleDateString() : "";
      const isOverdue = dueDateObj && dueDateObj < today && task.status !== "completed";

      return `
        <div class="task-item ${task.status === "completed" ? "is-completed" : ""}" data-id="${task._id}">
          <div class="task-info">
            <h3>${escapeHtml(task.title)}</h3>
            ${task.description ? `<p>${escapeHtml(task.description)}</p>` : ""}
            <div class="badges">
              <span class="badge ${task.priority}">${task.priority}</span>
              <span class="badge ${task.status}">${task.status}</span>
              ${dueLabel ? `<span class="badge ${isOverdue ? "overdue" : ""}">${isOverdue ? "Overdue: " : "Due: "}${dueLabel}</span>` : ""}
            </div>
          </div>
          <div class="task-actions">
            <select class="status-select" data-id="${task._id}" aria-label="Change status">
              <option value="pending" ${task.status === "pending" ? "selected" : ""}>Pending</option>
              <option value="in-progress" ${task.status === "in-progress" ? "selected" : ""}>In Progress</option>
              <option value="completed" ${task.status === "completed" ? "selected" : ""}>Completed</option>
            </select>
            <button class="btn btn-ghost btn-sm edit-btn" data-id="${task._id}" type="button">Edit</button>
            <button class="btn btn-danger btn-sm delete-btn" data-id="${task._id}" type="button">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
};

const loadTasks = async () => {
  try {
    const params = new URLSearchParams();
    if (filterStatus.value) params.set("status", filterStatus.value);
    if (filterPriority.value) params.set("priority", filterPriority.value);

    const query = params.toString() ? `?${params.toString()}` : "";
    const data = await apiRequest(`/tasks${query}`);
    allTasks = data.tasks;
    updateStats(allTasks);
    renderTasks();
  } catch (err) {
    showMessage(err.message, "error");
  }
};

const updateView = () => {
  const token = getToken();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (token && user) {
    authSection.classList.add("hidden");
    tasksSection.classList.remove("hidden");
    userBar.classList.remove("hidden");
    userNameEl.textContent = user.name;
    userAvatarEl.textContent = user.name.trim().charAt(0).toUpperCase();
    loadTasks();
  } else {
    authSection.classList.remove("hidden");
    tasksSection.classList.add("hidden");
    userBar.classList.add("hidden");
  }
};

tabLogin.addEventListener("click", () => switchAuthTab("login"));
tabRegister.addEventListener("click", () => switchAuthTab("register"));
cancelEditBtn.addEventListener("click", resetTaskForm);

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("login-email").value,
        password: document.getElementById("login-password").value,
      }),
    });
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    loginForm.reset();
    showMessage("Logged in successfully");
    updateView();
  } catch (err) {
    showMessage(err.message, "error");
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("register-name").value,
        email: document.getElementById("register-email").value,
        password: document.getElementById("register-password").value,
      }),
    });
    registerForm.reset();
    showMessage("Account created! Please log in.");
    switchAuthTab("login");
  } catch (err) {
    showMessage(err.message, "error");
  }
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  resetTaskForm();
  showMessage("Logged out");
  updateView();
});

taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById("task-title").value,
    description: document.getElementById("task-desc").value,
    priority: document.getElementById("task-priority").value,
    status: document.getElementById("task-status").value,
    dueDate: document.getElementById("task-due").value || null,
  };

  try {
    if (editTaskId.value) {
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
filterStatus.addEventListener("change", loadTasks);
filterPriority.addEventListener("change", loadTasks);

updateView();
