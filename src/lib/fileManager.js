import fs from 'fs';
import path from 'path';

const ROOT_DIR = process.cwd();
const BACKUP_ROOT = path.join(ROOT_DIR, '.admin_backups');

const IGNORED_DIRS = new Set([
  'node_modules',
  '.next',
  '.git',
  '.admin_backups',
  '.mysqld_data',
  'mysql_db_data',
  'template',
]);

const TEXT_EXTENSIONS = new Set([
  '.html', '.htm', '.css', '.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx',
  '.json', '.md', '.txt', '.xml', '.svg', '.sql', '.php', '.htaccess',
  '.env', '.yml', '.yaml', '.ini', '.conf',
]);

const IMAGE_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.ico', '.avif',
]);

export function getRootDir() {
  return ROOT_DIR;
}

export function isTextFile(relPath) {
  const base = path.basename(relPath).toLowerCase();
  if (base === '.env' || base === '.htaccess' || base.startsWith('.env.')) return true;
  const ext = path.extname(base).toLowerCase();
  return TEXT_EXTENSIONS.has(ext);
}

export function isImageFile(relPath) {
  return IMAGE_EXTENSIONS.has(path.extname(relPath).toLowerCase());
}

/**
 * Resolve and validate a relative path against the requested workspace scope.
 * - scope "frontend": restricted strictly to `public/`
 * - scope "backend": restricted to project root excluding `public/`, `node_modules/`, `.next/`, etc.
 */
export function resolveScopedPath(scope, relPath) {
  if (!relPath || typeof relPath !== 'string') {
    throw new Error('File path is required.');
  }

  const normalizedRel = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (normalizedRel.includes('..') || path.isAbsolute(normalizedRel)) {
    throw new Error('Invalid path: traversal is not allowed.');
  }

  const absPath = path.resolve(/*turbopackIgnore: true*/ ROOT_DIR, normalizedRel);
  if (!absPath.startsWith(ROOT_DIR + path.sep) && absPath !== ROOT_DIR) {
    throw new Error('Access outside project root is forbidden.');
  }

  const firstSegment = normalizedRel.split('/')[0];
  if (IGNORED_DIRS.has(firstSegment)) {
    throw new Error(`Directory "${firstSegment}" is protected.`);
  }

  if (scope === 'frontend') {
    const publicDir = path.join(ROOT_DIR, 'public');
    if (!absPath.startsWith(publicDir + path.sep) && absPath !== publicDir) {
      throw new Error('Frontend scope can only access files inside public/.');
    }
  } else if (scope === 'backend') {
    const publicDir = path.join(ROOT_DIR, 'public');
    if (absPath.startsWith(publicDir + path.sep) || absPath === publicDir) {
      throw new Error('Backend scope cannot modify frontend files in public/. Use Frontend Code Editor.');
    }
  } else {
    throw new Error('Invalid scope. Must be "frontend" or "backend".');
  }

  return { absPath, relPath: normalizedRel };
}

/**
 * List editable text files inside the given scope.
 */
export function listScopedFiles(scope) {
  const results = [];

  function walk(absDir) {
    if (!fs.existsSync(absDir)) return;
    const entries = fs.readdirSync(absDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(entry.name)) continue;
        if (scope === 'backend' && absDir === ROOT_DIR && entry.name === 'public') continue;
        if (scope === 'backend' && absDir === ROOT_DIR && entry.name === 'uploads') continue;
        walk(path.join(absDir, entry.name));
      } else if (entry.isFile()) {
        const full = path.join(absDir, entry.name);
        const rel = path.relative(ROOT_DIR, full).replace(/\\/g, '/');
        if (!isTextFile(rel)) continue;
        const stat = fs.statSync(full);
        results.push({
          path: rel,
          name: entry.name,
          dir: path.dirname(rel).replace(/\\/g, '/'),
          size: stat.size,
          ext: path.extname(entry.name).toLowerCase() || path.basename(entry.name).toLowerCase(),
          mtime: stat.mtime.toISOString(),
        });
      }
    }
  }

  const startDir = scope === 'frontend' ? path.join(ROOT_DIR, 'public') : ROOT_DIR;
  walk(startDir);

  results.sort((a, b) => a.path.localeCompare(b.path));
  return results;
}

/**
 * Save a timestamped backup copy of any file before modifying or deleting it.
 */
export function createBackup(relPath) {
  const absSource = path.join(/*turbopackIgnore: true*/ ROOT_DIR, relPath);
  if (!fs.existsSync(absSource)) return null;

  const safeFolder = relPath.replace(/[\\/]/g, '__').replace(/[^a-zA-Z0-9._-]/g, '_');
  const backupDir = path.join(BACKUP_ROOT, safeFolder);
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFileName = `${stamp}.bak`;
  const backupAbs = path.join(backupDir, backupFileName);
  fs.copyFileSync(absSource, backupAbs);

  // Keep at most 25 recent backups per file
  const all = fs.readdirSync(backupDir).filter((f) => f.endsWith('.bak')).sort().reverse();
  for (const old of all.slice(25)) {
    try {
      fs.unlinkSync(path.join(backupDir, old));
    } catch (e) {
      /* ignore */
    }
  }

  return backupFileName;
}

export function listBackups(relPath) {
  const safeFolder = relPath.replace(/[\\/]/g, '__').replace(/[^a-zA-Z0-9._-]/g, '_');
  const backupDir = path.join(BACKUP_ROOT, safeFolder);
  if (!fs.existsSync(backupDir)) return [];

  return fs
    .readdirSync(backupDir)
    .filter((f) => f.endsWith('.bak'))
    .sort()
    .reverse()
    .map((name) => {
      const stat = fs.statSync(path.join(backupDir, name));
      return {
        name,
        size: stat.size,
        createdAt: stat.mtime.toISOString(),
      };
    });
}

export function restoreBackup(relPath, backupName) {
  const safeFolder = relPath.replace(/[\\/]/g, '__').replace(/[^a-zA-Z0-9._-]/g, '_');
  const safeName = path.basename(backupName);
  const backupAbs = path.join(BACKUP_ROOT, safeFolder, safeName);
  if (!fs.existsSync(backupAbs)) {
    throw new Error('Backup snapshot not found.');
  }

  const targetAbs = path.join(/*turbopackIgnore: true*/ ROOT_DIR, relPath);
  // Backup current version before restoring
  if (fs.existsSync(targetAbs)) {
    createBackup(relPath);
  } else {
    fs.mkdirSync(path.dirname(targetAbs), { recursive: true });
  }
  fs.copyFileSync(backupAbs, targetAbs);
  return true;
}

/**
 * Case-insensitive text search across all files in a scope.
 */
export function searchInScope(scope, query, maxMatches = 150) {
  const needle = String(query || '');
  if (!needle) return [];
  const lower = needle.toLowerCase();

  const files = listScopedFiles(scope);
  const hits = [];

  for (const f of files) {
    if (hits.length >= maxMatches) break;
    // Skip very large files > 1.5MB
    if (f.size > 1500000) continue;
    const abs = path.join(/*turbopackIgnore: true*/ ROOT_DIR, f.path);
    let content;
    try {
      content = fs.readFileSync(abs, 'utf8');
    } catch {
      continue;
    }

    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(lower)) {
        hits.push({
          path: f.path,
          line: i + 1,
          preview: lines[i].trim().slice(0, 180),
        });
        if (hits.length >= maxMatches) break;
      }
    }
  }

  return hits;
}

/**
 * List all media/logo images in public/images and uploads/.
 */
export function listMediaAssets() {
  const assets = [];

  function walkMedia(absDir, urlPrefix) {
    if (!fs.existsSync(absDir)) return;
    const entries = fs.readdirSync(absDir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(absDir, entry.name);
      if (entry.isDirectory()) {
        walkMedia(full, `${urlPrefix}/${entry.name}`);
      } else if (entry.isFile() && isImageFile(entry.name)) {
        const stat = fs.statSync(full);
        const rel = path.relative(ROOT_DIR, full).replace(/\\/g, '/');
        const isLogo = /logo|symbol|favicon|brand/i.test(entry.name);
        assets.push({
          path: rel,
          name: entry.name,
          url: `${urlPrefix}/${entry.name}`,
          folder: urlPrefix.replace(/^\//, ''),
          size: stat.size,
          mtime: stat.mtime.toISOString(),
          isLogo,
        });
      }
    }
  }

  walkMedia(path.join(ROOT_DIR, 'public', 'images'), '/images');
  walkMedia(path.join(ROOT_DIR, 'uploads'), '/uploads');

  assets.sort((a, b) => {
    if (a.isLogo !== b.isLogo) return a.isLogo ? -1 : 1;
    return a.url.localeCompare(b.url);
  });

  return assets;
}
