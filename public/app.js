const API_BASE = "/api";

const authSection = document.getElementById("auth-section");
const tasksSection = document.getElementById("tasks-section");
const userBar = document.getElementById("user-bar");
const userNameEl = document.getElementById("user-name");
const messageEl = document.getElementById("message");

const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const logoutBtn = document.getElementById("logout-btn");

const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const filterStatus = document.getElementById("filter-status");
const filterPriority = document.getElementById("filter-priority");

const showMessage = (text, type = "success") => {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  setTimeout(() => messageEl.classList.add("hidden"), 4000);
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

const updateView = () => {
  const token = getToken();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (token && user) {
    authSection.classList.add("hidden");
    tasksSection.classList.remove("hidden");
    userBar.classList.remove("hidden");
    userNameEl.textContent = `Hi, ${user.name}`;
    loadTasks();
  } else {
    authSection.classList.remove("hidden");
    tasksSection.classList.add("hidden");
    userBar.classList.add("hidden");
  }
};

const renderTasks = (tasks) => {
  taskCount.textContent = tasks.length;
  if (!tasks.length) {
    taskList.innerHTML = "<p>No tasks found.</p>";
    return;
  }

  taskList.innerHTML = tasks
    .map((task) => {
      const due = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "";
      return `
        <div class="task-item" data-id="${task._id}">
          <div class="task-info">
            <h3>${escapeHtml(task.title)}</h3>
            ${task.description ? `<p>${escapeHtml(task.description)}</p>` : ""}
            <div class="badges">
              <span class="badge ${task.priority}">${task.priority}</span>
              <span class="badge ${task.status}">${task.status}</span>
              ${due ? `<span class="badge">Due: ${due}</span>` : ""}
            </div>
          </div>
          <div class="task-actions">
            <select class="status-select" data-id="${task._id}">
              <option value="pending" ${task.status === "pending" ? "selected" : ""}>Pending</option>
              <option value="in-progress" ${task.status === "in-progress" ? "selected" : ""}>In Progress</option>
              <option value="completed" ${task.status === "completed" ? "selected" : ""}>Completed</option>
            </select>
            <button class="btn btn-danger delete-btn" data-id="${task._id}" type="button">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
};

const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const loadTasks = async () => {
  try {
    const params = new URLSearchParams();
    if (filterStatus.value) params.set("status", filterStatus.value);
    if (filterPriority.value) params.set("priority", filterPriority.value);

    const query = params.toString() ? `?${params.toString()}` : "";
    const data = await apiRequest(`/tasks${query}`);
    renderTasks(data.tasks);
  } catch (err) {
    showMessage(err.message, "error");
  }
};

tabLogin.addEventListener("click", () => switchAuthTab("login"));
tabRegister.addEventListener("click", () => switchAuthTab("register"));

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
  showMessage("Logged out");
  updateView();
});

taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const dueDate = document.getElementById("task-due").value;
    await apiRequest("/tasks", {
      method: "POST",
      body: JSON.stringify({
        title: document.getElementById("task-title").value,
        description: document.getElementById("task-desc").value,
        priority: document.getElementById("task-priority").value,
        status: document.getElementById("task-status").value,
        dueDate: dueDate || undefined,
      }),
    });
    taskForm.reset();
    showMessage("Task added");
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
  if (!e.target.classList.contains("delete-btn")) return;
  try {
    await apiRequest(`/tasks/${e.target.dataset.id}`, { method: "DELETE" });
    showMessage("Task deleted");
    loadTasks();
  } catch (err) {
    showMessage(err.message, "error");
  }
});

filterStatus.addEventListener("change", loadTasks);
filterPriority.addEventListener("change", loadTasks);

updateView();
