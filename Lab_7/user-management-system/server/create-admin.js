const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.sqlite');
const hash = bcrypt.hashSync('admin123', 10);

db.run(
  `INSERT OR IGNORE INTO users (username, email, password, is_admin) VALUES (?, ?, ?, ?)`,
  ['admin', 'admin@test.com', hash, 1],
  function(err) {
    if (err) {
      console.error('Error:', err);
    } else {
      console.log('Admin user created with ID:', this.lastID);
    }
    db.close();
  }
);
