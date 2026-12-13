
const Database = require("better-sqlite3");
const path = require("path");

// Create or connect to the database
const db = new Database(path.join(__dirname, "templatehub.db"));

// Enable foreign key support
db.pragma("foreign_keys = ON");

// Create templates table
db.exec(`
  CREATE TABLE IF NOT EXISTS templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    tags TEXT DEFAULT '',
    html TEXT DEFAULT '',
    author TEXT DEFAULT 'Admin',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create users table
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user'
      CHECK (role IN ('admin', 'user')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create email index
db.exec(`
  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email
  ON users(email)
`);

console.log("TemplateHub database connected successfully!");
console.log("Templates and users tables are ready!");

module.exports = db;
