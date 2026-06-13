

import express from 'express';

import cors from 'cors';

import sqlite3 from 'sqlite3';

import { open } from 'sqlite';


const app = express();

const PORT = 5001;


app.use(cors());

app.use(express.json());


let db;


async function initializeDatabase() {

  db = await open({
    filename: './database.db',
    driver: sqlite3.Database
  });


  await db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    )
  `);


  const countResult = await db.get('SELECT COUNT(*) as count FROM tasks');
  if (countResult.count === 0) {

    await db.run("INSERT INTO tasks VALUES ('1', 'Refactor Auth Middleware', 'Optimize JWT verification flow tokens', 'todo', 'high', 0)");
    await db.run("INSERT INTO tasks VALUES ('2', 'Setup Global Context', 'Wire up application states cleanly', 'in_progress', 'medium', 0)");
    await db.run("INSERT INTO tasks VALUES ('3', 'Design Dark Mode UI', 'Fine-tune absolute neutral colors across CSS layouts', 'done', 'low', 0)");
  }
}


initializeDatabase().catch(err => {
  console.error('Database configuration failed completely:', err);
});


app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await db.all('SELECT * FROM tasks ORDER BY sort_order ASC');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve active records' });
  }
});


app.post('/api/tasks', async (req, res) => {
  const { id, title, description, status, priority, sort_order } = req.body;
  try {
    await db.run(
      'INSERT INTO tasks (id, title, description, status, priority, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
      [id, title, description || '', status, priority, sort_order || 0]
    );
    res.status(201).json({ message: 'Record entry committed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Database conflict insertion failure' });
  }
});


app.put('/api/tasks/reorder', async (req, res) => {
  const { tasks } = req.body;
  try {

    await db.run('BEGIN TRANSACTION');
    for (const task of tasks) {
      await db.run(
        'UPDATE tasks SET status = ?, sort_order = ? WHERE id = ?',
        [task.status, task.sort_order, task.id]
      );
    }

    await db.run('COMMIT');
    res.json({ message: 'Global order array synchronized cleanly' });
  } catch (error) {

    await db.run('ROLLBACK');
    res.status(500).json({ error: 'Batch operational transactional sequence failed' });
  }
});


app.delete('/api/tasks/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    res.json({ message: 'Task record purge successful' });
  } catch (error) {
    res.status(500).json({ error: 'Purge target execution crashed' });
  }
});


app.put('/api/tasks/:id', async (req, res) => {
  const { title, description, status, priority } = req.body;
  try {
    await db.run(
      'UPDATE tasks SET title = ?, description = ?, status = ?, priority = ? WHERE id = ?',
      [title, description, status, priority, req.params.id]
    );
    res.json({ message: 'Task updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task details' });
  }
});


app.delete('/api/tasks/clear/done', async (req, res) => {
  try {
    await db.run("DELETE FROM tasks WHERE status = 'done'");
    res.json({ message: 'Completed tasks wiped from database' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear completed tasks' });
  }
});


app.listen(PORT, () => {
  console.log(`Server executing securely on http://localhost:${PORT}`);
});