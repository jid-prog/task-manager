const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ─── DATABASE CONNECTION ──────────────────────
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'SAGING',
    database: 'taskmanager'
});

db.connect((err) => {
    if (err) {
        console.log('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database!');
});

// ─── REGISTER ────────────────────────────────
app.post('/api/register', (req, res) => {
    const { full_name, email, password } = req.body;

    if (!full_name || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const sql = 'INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)';
    db.query(sql, [full_name, email, password], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'Email already exists' });
            }
            return res.status(500).json({ message: 'Server error' });
        }
        res.status(201).json({ message: 'Registered successfully!' });
    });
});

// ─── LOGIN ────────────────────────────────────
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';
    db.query(sql, [email, password], (err, results) => {
        if (err) return res.status(500).json({ message: 'Server error' });

        if (results.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const user = results[0];
        res.json({
            message: 'Login successful!',
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email
            }
        });
    });
});

// ─── GET ALL TASKS ────────────────────────────
app.get('/api/tasks', (req, res) => {
    const user_id = req.query.user_id;
    const sql = 'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC';
    db.query(sql, [user_id], (err, results) => {
        if (err) return res.status(500).json({ message: 'Server error' });
        res.json(results);
    });
});

// ─── SEARCH TASKS ─────────────────────────────
app.get('/api/tasks/search', (req, res) => {
    const { user_id, keyword } = req.query;
    const sql = 'SELECT * FROM tasks WHERE user_id = ? AND (title LIKE ? OR description LIKE ?)';
    const search = `%${keyword}%`;
    db.query(sql, [user_id, search, search], (err, results) => {
        if (err) return res.status(500).json({ message: 'Server error' });
        res.json(results);
    });
});

// ─── ADD TASK ─────────────────────────────────
app.post('/api/tasks', (req, res) => {
    const { user_id, title, description, priority, status, due_date } = req.body;

    if (!title) {
        return res.status(400).json({ message: 'Title is required' });
    }

    const sql = 'INSERT INTO tasks (user_id, title, description, priority, status, due_date) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(sql, [user_id, title, description, priority, status, due_date], (err, result) => {
        if (err) return res.status(500).json({ message: 'Server error' });
        res.status(201).json({ message: 'Task added!', id: result.insertId });
    });
});

// ─── EDIT TASK ────────────────────────────────
app.put('/api/tasks/:id', (req, res) => {
    const { title, description, priority, status, due_date } = req.body;
    const sql = 'UPDATE tasks SET title=?, description=?, priority=?, status=?, due_date=? WHERE id=?';
    db.query(sql, [title, description, priority, status, due_date, req.params.id], (err) => {
        if (err) return res.status(500).json({ message: 'Server error' });
        res.json({ message: 'Task updated!' });
    });
});

// ─── DELETE TASK ──────────────────────────────
app.delete('/api/tasks/:id', (req, res) => {
    const sql = 'DELETE FROM tasks WHERE id = ?';
    db.query(sql, [req.params.id], (err) => {
        if (err) return res.status(500).json({ message: 'Server error' });
        res.json({ message: 'Task deleted!' });
    });
});

// ─── START SERVER ─────────────────────────────
app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});