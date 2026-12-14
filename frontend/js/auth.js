import { apiRequest, setAuth, clearAuth } from "./api.js";
import { showMessage, switchAuthTab, withButtonLoading } from "./ui.js";

const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const logoutBtn = document.getElementById("logout-btn");

export const initAuth = ({ onAuthChange, onLogout }) => {
  tabLogin.addEventListener("click", () => switchAuthTab("login"));
  tabRegister.addEventListener("click", () => switchAuthTab("register"));

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    await withButtonLoading(submitBtn, "Logging in...", async () => {
      try {
        const data = await apiRequest("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: document.getElementById("login-email").value,
            password: document.getElementById("login-password").value,
          }),
        });
        setAuth(data.token, data.user);
        loginForm.reset();
        showMessage("Logged in successfully");
        onAuthChange();
      } catch (err) {
        showMessage(err.message, "error");
      }
    });
  });

  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = registerForm.querySelector('button[type="submit"]');
    await withButtonLoading(submitBtn, "Creating account...", async () => {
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
  });

  logoutBtn.addEventListener("click", () => {
    clearAuth();
    if (onLogout) onLogout();
    showMessage("Logged out");
    onAuthChange();
  });
};
