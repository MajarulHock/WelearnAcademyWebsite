import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

const BACKUP_ROOT = path.join(/*turbopackIgnore: true*/ process.cwd(), '.admin_backups');

function safeResolveBackup(folder, fileName) {
  const f = path.basename(String(folder || ''));
  const n = path.basename(String(fileName || ''));
  if (!f || !n || f.includes('..') || n.includes('..')) return null;
  const abs = path.join(/*turbopackIgnore: true*/ BACKUP_ROOT, f, n);
  if (!abs.startsWith(BACKUP_ROOT + path.sep)) return null;
  return { folder: f, fileName: n, abs };
}

function folderToTargetRel(folder) {
  return folder.replace(/__/g, '/');
}

export async function GET(req) {
  const { errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    if (!fs.existsSync(/*turbopackIgnore: true*/ BACKUP_ROOT)) {
      return NextResponse.json({ success: true, data: [] });
    }
    const groups = [];
    const entries = fs.readdirSync(/*turbopackIgnore: true*/ BACKUP_ROOT, { withFileTypes: true });
    for (const ent of entries) {
      if (!ent.isDirectory()) continue;
      const dirAbs = path.join(/*turbopackIgnore: true*/ BACKUP_ROOT, ent.name);
      const files = fs
        .readdirSync(/*turbopackIgnore: true*/ dirAbs)
        .map((fn) => {
          const stat = fs.statSync(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ dirAbs, fn));
          return { fileName: fn, size: stat.size, modifiedAt: stat.mtime.toISOString() };
        })
        .sort((a, b) => (a.modifiedAt < b.modifiedAt ? 1 : -1));
      if (files.length > 0) {
        groups.push({ folder: ent.name, targetPath: folderToTargetRel(ent.name), backups: files });
      }
    }
    groups.sort((a, b) => a.targetPath.localeCompare(b.targetPath));
    return NextResponse.json({ success: true, data: groups });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { folder, fileName } = await req.json();
    const resolved = safeResolveBackup(folder, fileName);
    if (!resolved || !fs.existsSync(/*turbopackIgnore: true*/ resolved.abs)) {
      return NextResponse.json({ success: false, error: 'Backup file not found.' }, { status: 404 });
    }

    const targetRel = folderToTargetRel(resolved.folder);
    // Only allow restoring JSON/JS/CSS/HTML under public/ for safety
    if (!targetRel.startsWith('public/')) {
      return NextResponse.json({ success: false, error: 'Only public website content backups can be restored here.' }, { status: 403 });
    }

    const targetAbs = path.resolve(/*turbopackIgnore: true*/ process.cwd(), targetRel);
    if (!targetAbs.startsWith(path.join(/*turbopackIgnore: true*/ process.cwd(), 'public') + path.sep)) {
      return NextResponse.json({ success: false, error: 'Invalid restore path.' }, { status: 403 });
    }

    fs.copyFileSync(/*turbopackIgnore: true*/ resolved.abs, targetAbs);

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'RESTORE',
      entity_type: 'backup',
      entity_id: targetRel,
      summary: `Restored backup "${resolved.fileName}" to ${targetRel}`,
    });

    return NextResponse.json({ success: true, message: `Restored ${targetRel} from backup successfully!` });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
