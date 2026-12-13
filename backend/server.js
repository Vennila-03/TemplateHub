
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 5000;

// Use a private secret from an environment variable in production.
const JWT_SECRET = process.env.JWT_SECRET || "templatehub_dev_secret_change_me";

app.use(cors());
app.use(express.json());

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Please login first.",
    });
  }

  jwt.verify(token, JWT_SECRET, (error, user) => {
    if (error) {
      return res.status(403).json({
        success: false,
        message: "Invalid or expired token.",
      });
    }

    req.user = user;
    next();
  });
};

// Admin-only middleware
const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
    });
  }

  next();
};

// API home
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to TemplateHub API!",
  });
});

// REGISTER USER
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = db.prepare(
      "SELECT id FROM users WHERE email = ?"
    ).get(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = db.prepare(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES (?, ?, ?, 'user')
    `).run(name.trim(), normalizedEmail, passwordHash);

    res.status(201).json({
      success: true,
      message: "Registration successful!",
      userId: result.lastInsertRowid,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Registration failed.",
    });
  }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email?.trim() || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Email, password and role are required.",
      });
    }

    if (!["admin", "user"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role.",
      });
    }

    const user = db.prepare(
      "SELECT * FROM users WHERE email = ?"
    ).get(email.trim().toLowerCase());

    if (!user || user.role !== role) {
      return res.status(401).json({
        success: false,
        message: "Invalid login details or role.",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid login details or role.",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed.",
    });
  }
});

// GET ALL TEMPLATES
app.get("/api/templates", (req, res) => {
  try {
    const templates = db.prepare(
      "SELECT * FROM templates ORDER BY id DESC"
    ).all();

    res.json({ success: true, templates });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch templates.",
    });
  }
});

// ADD TEMPLATE - ADMIN ONLY
app.post(
  "/api/templates",
  authenticateToken,
  requireAdmin,
  (req, res) => {
    try {
      const { title, category, description, tags, html } = req.body;

      if (!title?.trim() || !category?.trim() || !description?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title, category and description are required.",
        });
      }

      const result = db.prepare(`
        INSERT INTO templates
        (title, category, description, tags, html, author)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        title.trim(),
        category.trim(),
        description.trim(),
        tags || "",
        html || "",
        req.user.email
      );

      res.status(201).json({
        success: true,
        message: "Template added successfully!",
        id: result.lastInsertRowid,
      });
    } catch (error) {
      console.error("Add template error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to add template.",
      });
    }
  }
);

// UPDATE TEMPLATE - ADMIN ONLY
app.put(
  "/api/templates/:id",
  authenticateToken,
  requireAdmin,
  (req, res) => {
    try {
      const { title, category, description, tags, html } = req.body;

      if (!title?.trim() || !category?.trim() || !description?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title, category and description are required.",
        });
      }

      const result = db.prepare(`
        UPDATE templates
        SET title = ?, category = ?, description = ?, tags = ?, html = ?
        WHERE id = ?
      `).run(
        title.trim(),
        category.trim(),
        description.trim(),
        tags || "",
        html || "",
        req.params.id
      );

      if (result.changes === 0) {
        return res.status(404).json({
          success: false,
          message: "Template not found.",
        });
      }

      res.json({
        success: true,
        message: "Template updated successfully!",
      });
    } catch (error) {
      console.error("Update template error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update template.",
      });
    }
  }
);

// DELETE TEMPLATE - ADMIN ONLY
app.delete(
  "/api/templates/:id",
  authenticateToken,
  requireAdmin,
  (req, res) => {
    try {
      const result = db.prepare(
        "DELETE FROM templates WHERE id = ?"
      ).run(req.params.id);

      if (result.changes === 0) {
        return res.status(404).json({
          success: false,
          message: "Template not found.",
        });
      }

      res.json({
        success: true,
        message: "Template deleted successfully!",
      });
    } catch (error) {
      console.error("Delete template error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete template.",
      });
    }
  }
);

// START SERVER
app.listen(PORT, "0.0.0.0", () => {
  console.log(`TemplateHub backend running on port ${PORT}`);
});
