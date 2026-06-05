const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'influencers.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readData() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); }
  catch { return []; }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function newInfluencer(name = '新账号') {
  return {
    id: crypto.randomUUID(),
    name,
    followers: 0,
    following: 0,
    total_likes: 0,
    notes: '',
    posts: Array.from({ length: 10 }, () => ({ title: '', likes: 0, collections: 0, comments: 0 })),
  };
}

// GET all
app.get('/api/influencers', (req, res) => {
  res.json(readData());
});

// POST create
app.post('/api/influencers', (req, res) => {
  const data = readData();
  const item = { ...newInfluencer(req.body.name || '新账号'), ...req.body, id: crypto.randomUUID() };
  data.push(item);
  writeData(data);
  res.status(201).json(item);
});

// PUT update
app.put('/api/influencers/:id', (req, res) => {
  const data = readData();
  const idx = data.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  data[idx] = { ...data[idx], ...req.body, id: req.params.id };
  writeData(data);
  res.json(data[idx]);
});

// DELETE
app.delete('/api/influencers/:id', (req, res) => {
  const data = readData();
  const idx = data.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  data.splice(idx, 1);
  writeData(data);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`XHS Analyzer App running at http://localhost:${PORT}`);
});
