
const readline = require("readline");
const bcrypt = require("bcryptjs");
const db = require("./database");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function createAdmin() {
  try {
    rl.question("Enter admin name: ", async (name) => {
      rl.question("Enter admin email: ", async (email) => {
        rl.question("Enter admin password: ", async (password) => {
          try {
            if (!name.trim() || !email.trim() || password.length < 8) {
              console.log("Enter valid details. Password must be at least 8 characters.");
              return;
            }

            const normalizedEmail = email.trim().toLowerCase();

            const existing = db.prepare(
              "SELECT id FROM users WHERE email = ?"
            ).get(normalizedEmail);

            if (existing) {
              console.log("This email is already registered.");
              return;
            }

            const passwordHash = await bcrypt.hash(password, 12);

            db.prepare(`
              INSERT INTO users (name, email, password_hash, role)
              VALUES (?, ?, ?, 'admin')
            `).run(name.trim(), normalizedEmail, passwordHash);

            console.log("Admin account created successfully!");
          } catch (error) {
            console.error("Error:", error.message);
          } finally {
            rl.close();
            db.close();
          }
        });
      });
    });
  } catch (error) {
    console.error(error);
    rl.close();
    db.close();
  }
}

createAdmin();