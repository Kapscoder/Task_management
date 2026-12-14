import { getToken, getUser } from "./api.js";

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

const TAB_ACTIVE =
  "rounded-lg bg-white py-2 text-sm font-semibold text-slate-900 shadow-sm transition";
const TAB_INACTIVE =
  "rounded-lg py-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900";

let toastTimer = null;

export const showMessage = (text, type = "success") => {
  messageEl.textContent = text;
  const style =
    type === "error"
      ? "border border-rose-200 bg-rose-50 text-rose-800"
      : "border border-emerald-200 bg-emerald-50 text-emerald-800";
  messageEl.className = `fixed right-5 top-20 z-50 rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg ${style}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => messageEl.classList.add("hidden"), 3500);
};

export const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const switchAuthTab = (mode) => {
  const isLogin = mode === "login";
  tabLogin.className = isLogin ? TAB_ACTIVE : TAB_INACTIVE;
  tabRegister.className = !isLogin ? TAB_ACTIVE : TAB_INACTIVE;
  loginForm.classList.toggle("hidden", !isLogin);
  registerForm.classList.toggle("hidden", isLogin);
};

export const withButtonLoading = async (btn, loadingText, fn) => {
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = loadingText;
  try {
    return await fn();
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
};

export const updateView = (onAuthenticated) => {
  const token = getToken();
  const user = getUser();

  if (token && user) {
    authSection.classList.add("hidden");
    tasksSection.classList.remove("hidden");
    userBar.classList.remove("hidden");
    userNameEl.textContent = user.name;
    userAvatarEl.textContent = user.name.trim().charAt(0).toUpperCase();
    if (onAuthenticated) onAuthenticated();
  } else {
    authSection.classList.remove("hidden");
    tasksSection.classList.add("hidden");
    userBar.classList.add("hidden");
  }
};
