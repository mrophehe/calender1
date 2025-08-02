import initSqlJs from 'sql.js';

let db: any = null;
let SQL: any = null;

// Initialize SQLite database
export const initDatabase = async () => {
  if (db) return db;

  try {
    // Initialize SQL.js
    SQL = await initSqlJs({
      locateFile: (file: string) => `https://sql.js.org/dist/${file}`
    });

    // Try to load existing database from localStorage
    const savedDb = localStorage.getItem('code-schedule-sqlite-db');
    if (savedDb) {
      const uint8Array = new Uint8Array(JSON.parse(savedDb));
      db = new SQL.Database(uint8Array);
    } else {
      // Create new database
      db = new SQL.Database();
      await createTables();
    }

    return db;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    // Fallback to in-memory database
    db = new SQL.Database();
    await createTables();
    return db;
  }
};

// Create database tables
const createTables = async () => {
  if (!db) return;

  // Tasks table
  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      text TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      date_key TEXT,
      is_general INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // Occasions table
  db.run(`
    CREATE TABLE IF NOT EXISTS occasions (
      id TEXT PRIMARY KEY,
      text TEXT NOT NULL,
      color TEXT NOT NULL,
      date_key TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // Thoughts table
  db.run(`
    CREATE TABLE IF NOT EXISTS thoughts (
      id TEXT PRIMARY KEY,
      text TEXT NOT NULL,
      category TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // Save database to localStorage
  saveDatabase();
};

// Save database to localStorage
export const saveDatabase = () => {
  if (!db) return;
  
  try {
    const data = db.export();
    const jsonData = JSON.stringify(Array.from(data));
    localStorage.setItem('code-schedule-sqlite-db', jsonData);
    
    // Also create a backup
    localStorage.setItem('code-schedule-sqlite-db-backup', jsonData);
  } catch (error) {
    console.error('Failed to save database:', error);
  }
};

// Task operations
export const addTaskToDb = async (task: any, dateKey?: string, isGeneral = false) => {
  if (!db) await initDatabase();
  
  const now = new Date().toISOString();
  db.run(
    `INSERT INTO tasks (id, text, completed, date_key, is_general, created_at, updated_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [task.id, task.text, task.completed ? 1 : 0, dateKey || null, isGeneral ? 1 : 0, now, now]
  );
  saveDatabase();
};

export const updateTaskInDb = async (taskId: string, updates: any) => {
  if (!db) await initDatabase();
  
  const now = new Date().toISOString();
  const fields = [];
  const values = [];
  
  if (updates.text !== undefined) {
    fields.push('text = ?');
    values.push(updates.text);
  }
  if (updates.completed !== undefined) {
    fields.push('completed = ?');
    values.push(updates.completed ? 1 : 0);
  }
  
  fields.push('updated_at = ?');
  values.push(now);
  values.push(taskId);
  
  db.run(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`, values);
  saveDatabase();
};

export const deleteTaskFromDb = async (taskId: string) => {
  if (!db) await initDatabase();
  
  db.run('DELETE FROM tasks WHERE id = ?', [taskId]);
  saveDatabase();
};

export const getTasksFromDb = async (dateKey?: string, isGeneral = false) => {
  if (!db) await initDatabase();
  
  let query = 'SELECT * FROM tasks WHERE is_general = ?';
  let params = [isGeneral ? 1 : 0];
  
  if (!isGeneral && dateKey) {
    query += ' AND date_key = ?';
    params.push(dateKey);
  }
  
  query += ' ORDER BY created_at DESC';
  
  const stmt = db.prepare(query);
  const results = [];
  
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push({
      id: row.id,
      text: row.text,
      completed: row.completed === 1,
      createdAt: new Date(row.created_at as string)
    });
  }
  
  stmt.free();
  return results;
};

export const getAllTasksFromDb = async () => {
  if (!db) await initDatabase();
  
  const stmt = db.prepare('SELECT * FROM tasks WHERE is_general = 0 ORDER BY date_key DESC, created_at DESC');
  const results: { [key: string]: any[] } = {};
  
  while (stmt.step()) {
    const row = stmt.getAsObject();
    const dateKey = row.date_key as string;
    
    if (!results[dateKey]) {
      results[dateKey] = [];
    }
    
    results[dateKey].push({
      id: row.id,
      text: row.text,
      completed: row.completed === 1,
      createdAt: new Date(row.created_at as string)
    });
  }
  
  stmt.free();
  return results;
};

// Occasion operations
export const addOccasionToDb = async (occasion: any, dateKey: string) => {
  if (!db) await initDatabase();
  
  const now = new Date().toISOString();
  db.run(
    `INSERT INTO occasions (id, text, color, date_key, created_at, updated_at) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [occasion.id, occasion.text, occasion.color, dateKey, now, now]
  );
  saveDatabase();
};

export const updateOccasionInDb = async (occasionId: string, updates: any) => {
  if (!db) await initDatabase();
  
  const now = new Date().toISOString();
  const fields = [];
  const values = [];
  
  if (updates.text !== undefined) {
    fields.push('text = ?');
    values.push(updates.text);
  }
  if (updates.color !== undefined) {
    fields.push('color = ?');
    values.push(updates.color);
  }
  
  fields.push('updated_at = ?');
  values.push(now);
  values.push(occasionId);
  
  db.run(`UPDATE occasions SET ${fields.join(', ')} WHERE id = ?`, values);
  saveDatabase();
};

export const deleteOccasionFromDb = async (occasionId: string) => {
  if (!db) await initDatabase();
  
  db.run('DELETE FROM occasions WHERE id = ?', [occasionId]);
  saveDatabase();
};

export const getOccasionsFromDb = async (dateKey: string) => {
  if (!db) await initDatabase();
  
  const stmt = db.prepare('SELECT * FROM occasions WHERE date_key = ? ORDER BY created_at DESC');
  const results = [];
  
  stmt.bind([dateKey]);
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push({
      id: row.id,
      text: row.text,
      color: row.color,
      createdAt: new Date(row.created_at as string)
    });
  }
  
  stmt.free();
  return results;
};

// Thought operations
export const addThoughtToDb = async (thought: any) => {
  if (!db) await initDatabase();
  
  const now = new Date().toISOString();
  db.run(
    `INSERT INTO thoughts (id, text, category, created_at, updated_at) 
     VALUES (?, ?, ?, ?, ?)`,
    [thought.id, thought.text, thought.category, now, now]
  );
  saveDatabase();
};

export const updateThoughtInDb = async (thoughtId: string, updates: any) => {
  if (!db) await initDatabase();
  
  const now = new Date().toISOString();
  const fields = [];
  const values = [];
  
  if (updates.text !== undefined) {
    fields.push('text = ?');
    values.push(updates.text);
  }
  if (updates.category !== undefined) {
    fields.push('category = ?');
    values.push(updates.category);
  }
  
  fields.push('updated_at = ?');
  values.push(now);
  values.push(thoughtId);
  
  db.run(`UPDATE thoughts SET ${fields.join(', ')} WHERE id = ?`, values);
  saveDatabase();
};

export const deleteThoughtFromDb = async (thoughtId: string) => {
  if (!db) await initDatabase();
  
  db.run('DELETE FROM thoughts WHERE id = ?', [thoughtId]);
  saveDatabase();
};

export const getThoughtsFromDb = async () => {
  if (!db) await initDatabase();
  
  const stmt = db.prepare('SELECT * FROM thoughts ORDER BY updated_at DESC');
  const results = [];
  
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push({
      id: row.id,
      text: row.text,
      category: row.category,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string)
    });
  }
  
  stmt.free();
  return results;
};