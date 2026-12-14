import { initAuth } from "./auth.js";
import { initTasks, loadTasks, resetTaskForm } from "./tasks.js";
import { updateView } from "./ui.js";

const syncView = () => updateView(loadTasks);

initAuth({
  onAuthChange: syncView,
  onLogout: resetTaskForm,
});

initTasks();
syncView();
