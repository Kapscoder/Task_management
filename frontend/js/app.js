import { setUnauthorizedHandler } from "./api.js";
import { initAuth } from "./auth.js";
import { initTasks, loadTasks, resetTaskForm } from "./tasks.js";
import { updateView } from "./ui.js";

const syncView = () => updateView(loadTasks);

setUnauthorizedHandler(() => {
  resetTaskForm();
  syncView();
});

initAuth({
  onAuthChange: syncView,
  onLogout: resetTaskForm,
});

initTasks();
syncView();
