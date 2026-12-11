const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const PORT = process.env.PORT || 4000;
const db = new Database(process.env.DB_FILE || "worksphere.db");

app.use(cors());
app.use(express.json({ limit: "1mb" }));

db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'To Do',
    assignee TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
  );
`);

const count = db.prepare("SELECT COUNT(*) AS n FROM projects").get().n;
if (count === 0) {
  const p = db.prepare("INSERT INTO projects (name, description) VALUES (?, ?)")
    .run("Website redesign", "Refresh the company website and improve accessibility.");
  db.prepare("INSERT INTO tasks (project_id, title, status, assignee) VALUES (?, ?, ?, ?)")
    .run(p.lastInsertRowid, "Prepare homepage wireframe", "In Progress", "Aniket");
  db.prepare("INSERT INTO tasks (project_id, title, status, assignee) VALUES (?, ?, ?, ?)")
    .run(p.lastInsertRowid, "Review mobile layout", "To Do", "Design team");
}

app.get("/health", (_req, res) => res.json({ status: "ok", service: "worksphere-api" }));

app.get("/api/projects", (_req, res) => {
  const projects = db.prepare(`
    SELECT p.*, COUNT(t.id) AS task_count
    FROM projects p LEFT JOIN tasks t ON t.project_id = p.id
    GROUP BY p.id ORDER BY p.id DESC
  `).all();
  res.json(projects);
});

app.post("/api/projects", (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
  if (!name || name.length > 100) return res.status(400).json({ error: "Project name is required (max 100 characters)." });
  const result = db.prepare("INSERT INTO projects (name, description) VALUES (?, ?)").run(name, description);
  res.status(201).json(db.prepare("SELECT * FROM projects WHERE id = ?").get(result.lastInsertRowid));
});

app.get("/api/tasks", (req, res) => {
  const projectId = req.query.projectId ? Number(req.query.projectId) : null;
  if (projectId !== null && !Number.isInteger(projectId)) return res.status(400).json({ error: "Invalid projectId." });
  const tasks = projectId
    ? db.prepare("SELECT * FROM tasks WHERE project_id = ? ORDER BY id DESC").all(projectId)
    : db.prepare("SELECT * FROM tasks ORDER BY id DESC").all();
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const projectId = Number(req.body.projectId);
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const assignee = typeof req.body.assignee === "string" ? req.body.assignee.trim() : "";
  if (!Number.isInteger(projectId) || projectId < 1) return res.status(400).json({ error: "A valid projectId is required." });
  if (!db.prepare("SELECT id FROM projects WHERE id = ?").get(projectId)) return res.status(404).json({ error: "Project not found." });
  if (!title || title.length > 160) return res.status(400).json({ error: "Task title is required (max 160 characters)." });
  const result = db.prepare("INSERT INTO tasks (project_id, title, assignee) VALUES (?, ?, ?)").run(projectId, title, assignee);
  res.status(201).json(db.prepare("SELECT * FROM tasks WHERE id = ?").get(result.lastInsertRowid));
});

app.patch("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const status = req.body.status;
  const allowed = ["To Do", "In Progress", "Done"];
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid task id." });
  if (!allowed.includes(status)) return res.status(400).json({ error: "Status must be To Do, In Progress, or Done." });
  const result = db.prepare("UPDATE tasks SET status = ? WHERE id = ?").run(status, id);
  if (!result.changes) return res.status(404).json({ error: "Task not found." });
  res.json(db.prepare("SELECT * FROM tasks WHERE id = ?").get(id));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Unexpected server error." });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`WorkSphere API running at http://localhost:${PORT}`));
}

module.exports = app;
