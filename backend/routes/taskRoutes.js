
const express = require("express");
const router = express.Router();

const Task = require("../models/Task");

// CREATE a new task
router.post("/", async (req, res) => {
    try {
        const { title, description, status, priority, dueDate } = req.body;

        const task = await Task.create({
            title,
            description,
            status,
            priority,
            dueDate
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            task
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid task ID"
        });
    }
});

// GET all tasks
router.get("/", async (req, res) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET a single task
router.get("/:id", async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            task
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid task ID"
        });
    }
});

// UPDATE a task
router.put("/:id", async (req, res) => {
    try {
        const allowedFields = ["title", "description", "status", "priority", "dueDate"];
        const body = req.body;

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a JSON object"
            });
        }

        const unsupportedFields = Object.keys(body).filter(
            (field) => !allowedFields.includes(field)
        );

        if (unsupportedFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Unsupported field(s): ${unsupportedFields.join(", ")}`
            });
        }

        if (
            Object.prototype.hasOwnProperty.call(body, "title") &&
            (typeof body.title !== "string" || body.title.trim() === "")
        ) {
            return res.status(400).json({
                success: false,
                message: "Task title cannot be empty"
            });
        }

        const updates = {};

        allowedFields.forEach((field) => {
            if (Object.prototype.hasOwnProperty.call(body, field)) {
                updates[field] = field === "title" ? body[field].trim() : body[field];
            }
        });

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID or field value"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to update task"
        });
    }
});

// DELETE a task
router.delete("/:id", async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid task ID"
        });
    }
});

module.exports = router;
