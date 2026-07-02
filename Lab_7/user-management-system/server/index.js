import express from 'express';
import session from 'express-session';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import sqlite3 from 'sqlite3';

const app = express();
const PORT = 3000;

// Database setup
const db = new sqlite3.Database('./database.sqlite');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    is_admin BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: 'user-management-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// Routes

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(`INSERT INTO users (username, email, password) VALUES (?, ?, ?)`,
      [username, email, hashedPassword],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Username or email already exists' });
          }
          return res.status(500).json({ error: 'Database error' });
        }
        
        req.session.userId = this.lastID;
        req.session.username = username;
        req.session.isAdmin = false;
        
        res.json({ 
          message: 'Registered successfully',
          user: { 
            id: this.lastID, 
            username, 
            email,
            isAdmin: false 
          }
        });
      }
    );
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
    if (err || !user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.isAdmin = user.is_admin === 1;
    
    res.json({ 
      message: 'Logged in successfully',
      user: { 
        id: user.id, 
        username: user.username, 
        email: user.email,
        isAdmin: user.is_admin === 1 
      }
    });
  });
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logged out successfully' });
});

// Get current user
app.get('/api/auth/me', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  db.get(`SELECT id, username, email, is_admin FROM users WHERE id = ?`, 
    [req.session.userId], 
    (err, user) => {
      if (err || !user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ 
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          isAdmin: user.is_admin === 1
        }
      });
    }
  );
});

// Get all users (admin only)
app.get('/api/users', (req, res) => {
  if (!req.session.userId || !req.session.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  db.all(`SELECT id, username, email, is_admin, created_at FROM users`, (err, users) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(users);
  });
});

// Get single user
app.get('/api/users/:id', (req, res) => {
  const userId = req.params.id;
  
  // Users can only view their own profile unless they're admin
  if (req.session.userId != userId && !req.session.isAdmin) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  db.get(`SELECT id, username, email, is_admin FROM users WHERE id = ?`, 
    [userId], 
    (err, user) => {
      if (err || !user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(user);
    }
  );
});

// Update user - FIXED: Admin can edit any user
app.put('/api/users/:id', async (req, res) => {
  const userId = req.params.id;
  
  // Users must be logged in
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  // Regular users can only update their own profile
  if (req.session.userId != userId && !req.session.isAdmin) {
    return res.status(403).json({ error: 'You can only edit your own profile' });
  }
  
  const { username, email, password } = req.body;
  
  if (!username || !email) {
    return res.status(400).json({ error: 'Username and email are required' });
  }
  
  try {
    let updateQuery = `UPDATE users SET username = ?, email = ?`;
    let queryParams = [username, email];
    
    if (password && password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateQuery += `, password = ?`;
      queryParams.push(hashedPassword);
    }
    
    updateQuery += ` WHERE id = ?`;
    queryParams.push(userId);
    
    db.run(updateQuery, queryParams, function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'Username or email already exists' });
        }
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json({ 
        message: 'User updated successfully',
        user: { id: userId, username, email }
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete user
app.delete('/api/users/:id', (req, res) => {
  const userId = req.params.id;
  
  // Users can only delete their own account unless they're admin
  if (req.session.userId != userId && !req.session.isAdmin) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  db.run(`DELETE FROM users WHERE id = ?`, [userId], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // If user deleted their own account, destroy session
    if (req.session.userId == userId) {
      req.session.destroy();
    }
    
    res.json({ message: 'User deleted successfully' });
  });
});

// Admin: Create user
app.post('/api/users', async (req, res) => {
  // Check if user is admin
  if (!req.session.userId || !req.session.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  const { username, email, password, isAdmin } = req.body;
  
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const adminFlag = isAdmin ? 1 : 0;
    
    db.run(`INSERT INTO users (username, email, password, is_admin) VALUES (?, ?, ?, ?)`,
      [username, email, hashedPassword, adminFlag],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Username or email already exists' });
          }
          return res.status(500).json({ error: 'Database error' });
        }
        
        res.json({ 
          message: 'User created successfully',
          user: { 
            id: this.lastID, 
            username, 
            email, 
            isAdmin: adminFlag === 1 
          }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});