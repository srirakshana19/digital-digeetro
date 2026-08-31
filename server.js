const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'submissions.db');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Database setup
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    db.run(`
      CREATE TABLE IF NOT EXISTS submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT,
        name TEXT,
        phone TEXT,
        email TEXT,
        brand TEXT,
        business TEXT,
        service TEXT,
        budget TEXT,
        timeline TEXT,
        message TEXT
      )
    `);
  }
});

// API Endpoint to save submission
app.post('/api/submissions', (req, res) => {
  const { name, phone, email, brand, business, service, budget, timeline, message } = req.body;
  const timestamp = new Date().toISOString();

  const query = `
    INSERT INTO submissions (timestamp, name, phone, email, brand, business, service, budget, timeline, message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(query, [timestamp, name, phone, email, brand, business, service, budget, timeline, message], function(err) {
    if (err) {
      console.error('Error inserting data:', err.message);
      return res.status(500).json({ error: 'Failed to save submission.' });
    }
    res.status(201).json({ message: 'Submission saved successfully.', id: this.lastID });
  });
});

// API Endpoint to get all submissions
app.get('/api/submissions', (req, res) => {
  const query = 'SELECT * FROM submissions ORDER BY timestamp DESC';
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching data:', err.message);
      return res.status(500).json({ error: 'Failed to retrieve submissions.' });
    }
    res.json(rows);
  });
});

// API Endpoint to delete a submission
app.delete('/api/submissions/:id', (req, res) => {
  const { id } = req.params;
  const query = 'DELETE FROM submissions WHERE id = ?';

  db.run(query, [id], function(err) {
    if (err) {
      console.error('Error deleting data:', err.message);
      return res.status(500).json({ error: 'Failed to delete submission.' });
    }
    res.json({ message: 'Submission deleted successfully.' });
  });
});

// Serve main client files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server environment running successfully at http://localhost:${PORT}`);
});
