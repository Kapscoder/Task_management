const mongoose = require("mongoose");
const Task = require("../models/Task");

// Finds a task by ID and verifies it belongs to the authenticated user.
const findOwnedTask = async (taskId, userId, res) => {
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    res.status(400).json({ message: "Invalid task ID" });
    return null;
  }

  const task = await Task.findById(taskId);
  if (!task) {
    res.status(404).json({ message: "Task not found" });
    return null;
  }

  if (task.user.toString() !== userId) {
    res.status(403).json({ message: "Not authorized to access this task" });
    return null;
  }

  return task;
};

const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body || {};

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Task title is required" });
    }

    const task = await Task.create({
      title: title.trim(),
      description,
      status,
      priority,
      dueDate,
      user: req.user,
    });

    return res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    const statusCode = error.name === "ValidationError" ? 400 : 500;
    return res.status(statusCode).json({
      message: statusCode === 400 ? "Validation error" : "Server error",
      error: error.message,
    });
  }
};

const getTasks = async (req, res) => {
  try {
    const filter = { user: req.user };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user, res);
    if (!task) return;

    return res.status(200).json({ task });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user, res);
    if (!task) return;

    const allowedFields = ["title", "description", "status", "priority", "dueDate"];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body && req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    const statusCode = error.name === "ValidationError" ? 400 : 500;
    return res.status(statusCode).json({
      message: statusCode === 400 ? "Validation error" : "Server error",
      error: error.message,
    });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user, res);
    if (!task) return;

    await task.deleteOne();

    return res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
