// ======================
// server.js
// ======================
require('dotenv').config();
const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret_in_prod";

// MongoDB Connection
mongoose.connect(
    "mongodb+srv://riskibuba95_db_user:Dan181284%40@alex.6an13ao.mongodb.net/projektcoba"
)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Models
const User = require("./models/User");
const Message = require("./models/Message");
const Comment = require("./models/Comment");

// =====================================
// JWT Middleware
// =====================================
function signToken(payload) {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });
}

function verifyTokenMiddleware(req, res, next) {
    const authorization = req.headers.authorization;
    if (!authorization)
        return res.status(401).json({ error: "No token provided" });

    const parts = authorization.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer")
        return res.status(401).json({ error: "Invalid token format" });

    const token = parts[1];

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ error: "Invalid or expired token" });
        req.user = decoded; 
        next();
    });
}

function requireAdmin(req, res, next) {
    if (req.user && req.user.role === "admin") return next();
    return res.status(403).json({ error: "Admin access required" });
}

// =====================================
// AUTH ROUTES
// =====================================

// REGISTER
app.post("/register", async (req, res) => {
    try {
        const { email, password } = req.body;

        const exist = await User.findOne({ email });
        if (exist) return res.status(400).json({ error: "Email sudah terdaftar" });

        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({
            email,
            password: hash,
            role: "user"
        });

        const token = signToken({ id: user._id, email: user.email, role: user.role });

        res.json({ message: "Register sukses!", token });
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// LOGIN
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ error: "User tidak ditemukan" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ error: "Password salah" });

        const token = signToken({ id: user._id, email: user.email, role: user.role });

        res.json({
            message: "Login sukses!",
            token,
            email: user.email,
            role: user.role
        });

    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// =====================================
// CHAT ROUTES (FINAL FIXED VERSION)
// =====================================

// GET semua pesan
app.get("/api/messages", async (req, res) => {
    try {
        const items = await Message.find().sort({ _id: 1 }).limit(200);
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// KIRIM pesan baru (harus login)
app.post("/api/messages", verifyTokenMiddleware, async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || message.trim() === "")
            return res.status(400).json({ error: "Pesan kosong" });

        const doc = await Message.create({
            name: req.user.email,
            message
        });

        io.emit("new_message", doc);

        res.json({ success: true, doc });

    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// =====================================
// COMMENT SYSTEM
// =====================================

// SIMPAN KOMENTAR
app.post("/comment", verifyTokenMiddleware, async (req, res) => {
    try {
        const { comment } = req.body;

        if (!comment || comment.trim() === "")
            return res.status(400).json({ error: "Komentar tidak boleh kosong" });

        const doc = await Comment.create({
            name: req.user.email,
            comment
        });

        res.json({ message: "Komentar berhasil disimpan", doc });

    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// GET semua komentar
app.get("/comment", async (req, res) => {
    try {
        const data = await Comment.find().sort({ _id: -1 }).limit(200);
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// =====================================
// ADMIN ROUTES
// =====================================

// GET semua user
app.get("/admin/users", verifyTokenMiddleware, requireAdmin, async (req, res) => {
    const users = await User.find().select("-password");
    res.json(users);
});

// DELETE user
app.delete("/admin/user/:id", verifyTokenMiddleware, requireAdmin, async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
});

// GET semua messages
app.get("/admin/messages", verifyTokenMiddleware, requireAdmin, async (req, res) => {
    const msgs = await Message.find().sort({ _id: -1 });
    res.json(msgs);
});

// DELETE message
app.delete("/admin/message/:id", verifyTokenMiddleware, requireAdmin, async (req, res) => {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: "Message deleted" });
});

// GET semua comments
app.get("/admin/comments", verifyTokenMiddleware, requireAdmin, async (req, res) => {
    const comments = await Comment.find().sort({ _id: -1 });
    res.json(comments);
});

// DELETE comment
app.delete("/admin/comment/:id", verifyTokenMiddleware, requireAdmin, async (req, res) => {
    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: "Comment deleted" });
});

// =====================================
// SOCKET.IO
// =====================================
io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("Socket disconnected:", socket.id);
    });
});

// =====================================
// START SERVER
// =====================================
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
