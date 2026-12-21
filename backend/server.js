
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// Middleware
const allowedOrigins = new Set(["http://localhost:5173"]);

if (process.env.FRONTEND_URL) {
    allowedOrigins.add(process.env.FRONTEND_URL.replace(/\/+$/, ""));
}

app.use((req, res, next) => {
    const origin = req.headers.origin;

    if (!origin || allowedOrigins.has(origin)) {
        return next();
    }

    res.status(403).json({
        success: false,
        message: "Origin not allowed"
    });
});

app.use(cors({
    origin: (origin, callback) => {
        callback(null, !origin || allowedOrigins.has(origin));
    }
}));
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to TaskFlow API!");
});

// Task routes
app.use("/api/tasks", taskRoutes);

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`TaskFlow server running on port ${PORT}`);
    });
};

startServer();
