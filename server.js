require('dotenv').config();
const express = require('express');
const fs = require('node:fs/promises');
const path = require('node:path');
const multer = require('multer');
const app = express();
const root = path.join(__dirname, 'web');
const webPath = '/' + (process.env.WEB_PATH || 'web').trim().replace(/^\/+|\/+$/g, '');
if (!/^\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(webPath) ||
    ['console', 'api'].includes(webPath.split('/')[1].toLowerCase())) {
  throw new Error('WEB_PATH must contain URL segments and cannot start with /console or /api');
}
const stateFile = path.join(__dirname, 'storage/file-states.json');
const logFile = path.join(__dirname, 'storage/logs/console-activity.jsonl');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024, files: 20 } });
app.use(express.json({ limit: '12mb' }));
let logQueue = Promise.resolve();
// Activity history records only operations that change files or folders.
const activityActions = new Set([
  'file.create', 'file.edit', 'file.upload', 'folder.create', 'folder.upload',
  'item.rename', 'item.move', 'item.delete', 'file.status'
]);
function activityFields(details) {
  const fields = {};
  for (const key of ['path', 'name', 'names', 'destination', 'relativePath', 'errorCode', 'state']) {
    if (details[key] !== undefined) fields[key] = details[key];
  }
  return fields;
}
function log(action, details, status) {
  if (!activityActions.has(action)) return Promise.resolve();
  const entry = JSON.stringify({
    timestamp: new Date().toISOString(), action, ...activityFields(details), status
  }) + '\n';
  const write = logQueue.then(async () => {
    await fs.mkdir(path.dirname(logFile), { recursive: true });
    await fs.appendFile(logFile, entry);
  });
  logQueue = write.catch(() => {});
  return write;
}
async function readActivity() {
  await logQueue;
  let content;
  try { content = await fs.readFile(logFile, 'utf8'); }
  catch (err) { if (err.code === 'ENOENT') return []; throw err; }
  return content.split('\n').filter(Boolean).map(line => JSON.parse(line))
    .filter(e => activityActions.has(e.action))
    .map(e => ({ timestamp: e.timestamp, action: e.action, ...activityFields(e), status: e.status }))
    .reverse();
}
// File labels are stored separately from the website files. Active is the default.
let stateQueue = Promise.resolve();
async function readStates() {
  await stateQueue;
  try { return new Set(JSON.parse(await fs.readFile(stateFile, 'utf8'))); }
  catch (err) { if (err.code === 'ENOENT') return new Set(); throw err; }
}
function changeStates(update) {
  const write = stateQueue.then(async () => {
    let values;
    try { values = new Set(JSON.parse(await fs.readFile(stateFile, 'utf8'))); }
    catch (err) { if (err.code !== 'ENOENT') throw err; values = new Set(); }
    update(values);
    await fs.mkdir(path.dirname(stateFile), { recursive: true });
    await fs.writeFile(stateFile, JSON.stringify([...values].sort(), null, 2));
  });
  stateQueue = write.catch(() => {});
  return write;
}
function relocateStates(from, to) {
  return changeStates(values => {
    for (const p of [...values]) {
      if (p !== from && !p.startsWith(from + '/')) continue;
      values.delete(p);
      if (to !== null) values.add(to + p.slice(from.length));
    }
  });
}
function resolveItem(rel = '') {
  if (typeof rel !== 'string' || rel.includes('\\') || path.isAbsolute(rel) || rel.split('/').some(p => p === '..' || p === '.')) throw new Error('Invalid path');
  const target = path.resolve(root, rel);
  if (target !== root && !target.startsWith(root + path.sep)) throw new Error('Invalid path');
  return target;
}
function nameOnly(name) {
  if (typeof name !== 'string' || !name || name === '.' || name === '..' || /[\\/:*?"<>|\x00-\x1f]/.test(name)) throw new Error('Invalid name');
  return name;
}
async function existingItem(rel) {
  const target = resolveItem(rel);
  let current = root;
  for (const part of (rel || '').split('/').filter(Boolean)) {
    current = path.join(current, part);
    if ((await fs.lstat(current)).isSymbolicLink()) throw new Error('Unsupported item');
  }
  return target;
}
function action(name, fn) {
  return async (req, res) => {
    const details = {};
    try {
      const result = await fn(req, details);
      await log(name, details, 'success');
      res.json(result || { ok: true });
    } catch (err) {
      await log(name, { ...details, errorCode: err.code || 'OPERATION_FAILED' }, 'error').catch(() => {});
      res.status(400).json({ error: err.message });
    }
  };
}
// Supply the configured website URL to the Console.
app.get('/console/config.js', (req, res) => {
  res.set('Cache-Control', 'no-store').type('application/javascript')
    .send('window.CONSOLE_CONFIG = ' + JSON.stringify({ webPath }) + ';');
});
app.get('/console', (req, res) => res.sendFile(path.join(__dirname, 'console/index.html')));
// Serve Font Awesome locally so the Console also works offline.
app.use('/console/font-awesome', express.static(path.dirname(require.resolve('font-awesome/package.json'))));
app.use('/console', express.static(path.join(__dirname, 'console'), { index: false }));
app.get('/api/items', action('items.list', async (req, d) => {
  d.path = req.query.path || '';
  const dir = await existingItem(d.path);
  const entries = await fs.readdir(dir, { withFileTypes: true });
  // Show actual filesystem dates and recorded Console activity in the browser.
  const inactive = await readStates();
  const events = (await readActivity()).filter(e => e.status === 'success');
  const affected = e => {
    const combine = (a, b) => a ? a + '/' + b : b;
    if (e.action === 'file.create') return [combine(e.path, e.name)];
    if (e.action === 'file.edit') return [e.path];
    if (e.action === 'folder.create') return [combine(e.path, e.name)];
    if (e.action === 'file.upload') return (e.names || []).map(n => combine(e.path, n));
    if (e.action === 'folder.upload') return [combine(e.path, e.relativePath)];
    if (e.action === 'item.rename') return [combine(path.posix.dirname(e.path) === '.' ? '' : path.posix.dirname(e.path), e.name)];
    if (e.action === 'item.move') return [combine(e.destination, path.posix.basename(e.path))];
    return [];
  };
  const items = await Promise.all(entries.filter(e => e.isFile() || e.isDirectory()).map(async e => {
    const rel = d.path ? d.path + '/' + e.name : e.name;
    const stat = await fs.stat(path.join(dir, e.name));
    const activity = events.find(event => affected(event).some(p => p === rel || p.startsWith(rel + '/')));
    return { name: e.name, type: e.isDirectory() ? 'folder' : 'file', inactive: e.isFile() && inactive.has(rel), modifiedAt: stat.mtime.toISOString(), activity: activity || null };
  }));
  items.sort((a,b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
  return { items, latestActivity: events[0] || null };
}));
// Directory tree and file-name search for the Console sidebar.
app.get('/api/tree', action('tree.list', async (req, d) => {
  d.path = req.query.path || '';
  const dir = await existingItem(d.path);
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const inactive = await readStates();
  return { items: entries.filter(e => e.isDirectory() || e.isFile())
    .map(e => ({ name: e.name, type: e.isDirectory() ? 'folder' : 'file', inactive: e.isFile() && inactive.has(d.path ? d.path + '/' + e.name : e.name) }))
    .sort((a,b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name)) };
}));
app.get('/api/tree-search', action('tree.search', async (req, d) => {
  d.query = String(req.query.q || '').slice(0, 200);
  const q = d.query.toLocaleLowerCase();
  const items = [];
  const inactive = await readStates();
  async function walk(dir, prefix) {
    if (items.length >= 200) return;
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const e of entries) {
      if (!e.isDirectory() && !e.isFile()) continue;
      const rel = prefix ? prefix + '/' + e.name : e.name;
      if (rel.toLocaleLowerCase().includes(q)) items.push({ path: rel, type: e.isDirectory() ? 'folder' : 'file', inactive: e.isFile() && inactive.has(rel) });
      if (items.length >= 200) break;
      if (e.isDirectory()) await walk(path.join(dir, e.name), rel);
    }
  }
  if (q) await walk(root, '');
  return { items, limited: items.length >= 200 };
}));
app.post('/api/file-status', action('file.status', async (req, d) => {
  d.path = req.body.path; d.state = req.body.state;
  if (!d.path || !['active', 'inactive'].includes(d.state)) throw new Error('Invalid file status');
  const target = await existingItem(d.path);
  if (!(await fs.stat(target)).isFile()) throw new Error('Select a file');
  await changeStates(values => {
    if (d.state === 'inactive') values.add(d.path); else values.delete(d.path);
  });
}));
app.post('/api/create-file', action('file.create', async (req, d) => {
  d.path = req.body.path || ''; d.name = req.body.name;
  const parent = await existingItem(d.path);
  await fs.writeFile(path.join(parent, nameOnly(d.name)), '', { flag: 'wx' });
}));
app.post('/api/folders', action('folder.create', async (req, d) => {
  d.path = req.body.path || ''; d.name = req.body.name;
  const parent = await existingItem(d.path);
  await fs.mkdir(path.join(parent, nameOnly(d.name)));
}));
app.post('/api/upload', (req, res, next) => upload.array('files', 20)(req, res, async err => {
  if (err) {
    await log('file.upload', { errorCode: err.code || 'UPLOAD_FAILED' }, 'error').catch(() => {});
    return res.status(400).json({ error: err.message });
  }
  next();
}), action('file.upload', async (req, d) => {
  d.path = req.body.path || ''; d.names = (req.files || []).map(f => f.originalname);
  if (!d.names.length) throw new Error('Select files');
  const parent = await existingItem(d.path);
  for (const file of req.files) {
    await fs.writeFile(path.join(parent, nameOnly(file.originalname)), file.buffer, { flag: 'wx' });
  }
}));
// Upload one folder file at a time, retaining its relative folder path.
app.post('/api/upload-folder', (req, res, next) => upload.single('file')(req, res, async err => {
  if (err) {
    await log('folder.upload', { errorCode: err.code || 'UPLOAD_FAILED' }, 'error').catch(() => {});
    return res.status(400).json({ error: err.message });
  }
  next();
}), action('folder.upload', async (req, d) => {
  d.path = req.body.path || '';
  d.relativePath = req.body.relativePath;
  if (!req.file || typeof d.relativePath !== 'string') throw new Error('Select a folder file');
  const parts = d.relativePath.split('/');
  if (parts.length < 2) throw new Error('Invalid folder path');
  parts.forEach(nameOnly);
  let relative = d.path;
  await existingItem(relative);
  for (const part of parts.slice(0, -1)) {
    relative = relative ? relative + '/' + part : part;
    const target = resolveItem(relative);
    try {
      await fs.mkdir(target);
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
      const existing = await existingItem(relative);
      if (!(await fs.stat(existing)).isDirectory()) throw new Error('Folder name already exists');
    }
  }
  const parent = await existingItem(relative);
  await fs.writeFile(path.join(parent, parts[parts.length - 1]), req.file.buffer, { flag: 'wx' });
}));
// Read and save text files from the Console editor.
async function readTextFile(relative) {
  if (!relative) throw new Error('Select a file');
  const target = await existingItem(relative);
  const stat = await fs.stat(target);
  if (!stat.isFile() || stat.size > 2 * 1024 * 1024) throw new Error('File must be a text file under 2 MB');
  const bytes = await fs.readFile(target);
  if (bytes.includes(0)) throw new Error('Binary files cannot be edited');
  let content;
  try { content = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { throw new Error('Only UTF-8 text files can be edited'); }
  return { target, content, modifiedAt: stat.mtime.toISOString() };
}
app.get('/api/file', action('file.read', async (req, d) => {
  d.path = req.query.path;
  const file = await readTextFile(d.path);
  return { content: file.content, modifiedAt: file.modifiedAt };
}));
app.post('/api/file', action('file.edit', async (req, d) => {
  d.path = req.body.path;
  if (typeof req.body.content !== 'string' || Buffer.byteLength(req.body.content, 'utf8') > 2 * 1024 * 1024) throw new Error('Text exceeds 2 MB');
  const file = await readTextFile(d.path);
  if (req.body.modifiedAt !== file.modifiedAt) throw new Error('File changed since opening. Reload before saving.');
  await fs.writeFile(file.target, req.body.content, 'utf8');
  return { modifiedAt: (await fs.stat(file.target)).mtime.toISOString() };
}));
app.post('/api/rename', action('item.rename', async (req, d) => {
  d.path = req.body.path; d.name = req.body.name;
  if (!d.path) throw new Error('Select an item');
  const src = await existingItem(d.path);
  const dest = path.join(path.dirname(src), nameOnly(d.name));
  try { await fs.lstat(dest); throw new Error('Name already exists'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  await fs.rename(src, dest);
  const nextPath = path.relative(root, dest).split(path.sep).join('/');
  await relocateStates(d.path, nextPath);
}));
app.post('/api/move', action('item.move', async (req, d) => {
  d.path = req.body.path; d.destination = req.body.destination || '';
  if (!d.path) throw new Error('Select an item');
  const src = await existingItem(d.path);
  const dest = path.join(await existingItem(d.destination), path.basename(src));
  try { await fs.lstat(dest); throw new Error('Destination already exists'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  await fs.rename(src, dest);
  await relocateStates(d.path, path.relative(root, dest).split(path.sep).join('/'));
}));
app.post('/api/delete', action('item.delete', async (req, d) => {
  d.path = req.body.path;
  if (!d.path) throw new Error('Select an item');
  await fs.rm(await existingItem(d.path), { recursive: true });
  await relocateStates(d.path, null);
}));
app.get('/api/logs', async (req, res) => {
  try { res.json({ entries: await readActivity() }); }
  catch (err) { res.status(500).json({ error: err.message }); }
});
// Inactive files remain editable in the Console but are not published on the website.
app.use(webPath, async (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  try {
    const relative = decodeURIComponent(req.path).split('/').filter(Boolean).join('/');
    const target = await existingItem(relative);
    let publishedPath = relative;
    const stat = await fs.stat(target);
    if (stat.isDirectory()) publishedPath = relative ? relative + '/index.html' : 'index.html';
    const inactive = await readStates();
    const samePath = p => process.platform === 'win32'
      ? p.toLowerCase() === publishedPath.toLowerCase() : p === publishedPath;
    if ([...inactive].some(samePath)) return res.sendStatus(404);
    next();
  } catch (err) {
    if (err.code === 'ENOENT' || err.code === 'ENOTDIR') return next();
    if (err instanceof URIError || err.message === 'Invalid path' || err.message === 'Unsupported item') return res.sendStatus(404);
    next(err);
  }
}, express.static(root));

app.use((err, req, res, next) => res.status(500).json({ error: err.message }));
async function start() {
  await fs.mkdir(root, { recursive: true });
  await fs.mkdir(path.dirname(logFile), { recursive: true });
  const port = Number(process.env.PORT || 3000);
  app.listen(port, '127.0.0.1', () => console.log('Console: http://localhost:' + port + '/console'));
}
if (require.main === module) start().catch(console.error);
module.exports = app;
