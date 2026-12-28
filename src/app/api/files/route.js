import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import {
  resolveScopedPath,
  listScopedFiles,
  isTextFile,
  createBackup,
  listBackups,
  restoreBackup,
  searchInScope,
} from '@/lib/fileManager';

function permissionForScope(scope) {
  return scope === 'backend' ? PERMISSIONS.FILES_BACKEND_MANAGE : PERMISSIONS.FILES_FRONTEND_MANAGE;
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get('scope') === 'backend' ? 'backend' : 'frontend';

  const { errorResponse } = await requireAuth(req, permissionForScope(scope));
  if (errorResponse) return errorResponse;

  try {
    const mode = searchParams.get('mode') || 'list';

    if (mode === 'search') {
      const q = searchParams.get('q') || '';
      const hits = searchInScope(scope, q);
      return NextResponse.json({ success: true, data: hits });
    }

    if (mode === 'read') {
      const filePath = searchParams.get('path');
      const { absPath, relPath } = resolveScopedPath(scope, filePath);
      if (!fs.existsSync(absPath)) {
        return NextResponse.json({ success: false, error: 'File not found.' }, { status: 404 });
      }
      if (!isTextFile(relPath)) {
        return NextResponse.json({ success: false, error: 'Binary file cannot be edited as text.' }, { status: 400 });
      }
      const content = fs.readFileSync(absPath, 'utf8');
      const stat = fs.statSync(absPath);
      const backups = listBackups(relPath);
      return NextResponse.json({
        success: true,
        data: {
          path: relPath,
          name: path.basename(relPath),
          content,
          size: stat.size,
          mtime: stat.mtime.toISOString(),
          backups,
        },
      });
    }

    if (mode === 'backups') {
      const filePath = searchParams.get('path');
      const { relPath } = resolveScopedPath(scope, filePath);
      return NextResponse.json({ success: true, data: listBackups(relPath) });
    }

    // Default: list files
    const files = listScopedFiles(scope);
    return NextResponse.json({ success: true, scope, data: files });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PUT(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body.' }, { status: 400 });
  }

  const scope = body.scope === 'backend' ? 'backend' : 'frontend';
  const { user, errorResponse } = await requireAuth(req, permissionForScope(scope));
  if (errorResponse) return errorResponse;

  try {
    const { absPath, relPath } = resolveScopedPath(scope, body.path);
    if (!isTextFile(relPath)) {
      return NextResponse.json({ success: false, error: 'Only text/code files can be saved.' }, { status: 400 });
    }
    if (typeof body.content !== 'string') {
      return NextResponse.json({ success: false, error: 'Content must be a string.' }, { status: 400 });
    }

    const backupName = fs.existsSync(absPath) ? createBackup(relPath) : null;
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, body.content, 'utf8');

    const stat = fs.statSync(absPath);
    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: `${scope}_file`,
      entity_id: relPath,
      summary: `Saved ${scope} file "${relPath}" (${stat.size} bytes${backupName ? ', backup created' : ''})`,
    });

    return NextResponse.json({
      success: true,
      message: `Saved "${relPath}" successfully.`,
      backupName,
      backups: listBackups(relPath),
      size: stat.size,
      mtime: stat.mtime.toISOString(),
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body.' }, { status: 400 });
  }

  const scope = body.scope === 'backend' ? 'backend' : 'frontend';
  const { user, errorResponse } = await requireAuth(req, permissionForScope(scope));
  if (errorResponse) return errorResponse;

  try {
    const action = body.action || 'create';
    const db = await createConnection();

    if (action === 'restore') {
      const { relPath } = resolveScopedPath(scope, body.path);
      restoreBackup(relPath, body.backupName);
      const content = fs.readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), relPath), 'utf8');
      await logAudit(db, {
        user,
        action: 'UPDATE',
        entity_type: `${scope}_file`,
        entity_id: relPath,
        summary: `Restored "${relPath}" from backup ${body.backupName}`,
      });
      return NextResponse.json({
        success: true,
        message: `Restored "${relPath}" from snapshot.`,
        content,
        backups: listBackups(relPath),
      });
    }

    if (action === 'replace_all') {
      const findText = String(body.find || '');
      const replaceText = String(body.replace ?? '');
      if (!findText) {
        return NextResponse.json({ success: false, error: 'Search text is required.' }, { status: 400 });
      }

      const files = listScopedFiles(scope);
      let filesChanged = 0;
      let totalReplacements = 0;
      const changedPaths = [];

      for (const f of files) {
        // Never bulk-replace inside .env files for safety
        if (path.basename(f.path).toLowerCase().startsWith('.env')) continue;
        if (f.size > 1500000) continue;

        const abs = path.join(/*turbopackIgnore: true*/ process.cwd(), f.path);
        const content = fs.readFileSync(abs, 'utf8');
        if (!content.includes(findText)) continue;

        const parts = content.split(findText);
        const count = parts.length - 1;
        createBackup(f.path);
        fs.writeFileSync(abs, parts.join(replaceText), 'utf8');
        filesChanged += 1;
        totalReplacements += count;
        changedPaths.push(f.path);
      }

      if (filesChanged > 0) {
        await logAudit(db, {
          user,
          action: 'UPDATE',
          entity_type: `${scope}_file`,
          entity_id: 'bulk_replace',
          summary: `Replaced "${findText.slice(0, 40)}" → "${replaceText.slice(0, 40)}" (${totalReplacements} hits across ${filesChanged} ${scope} files)`,
        });
      }

      return NextResponse.json({
        success: true,
        message: filesChanged > 0
          ? `Replaced ${totalReplacements} occurrence(s) across ${filesChanged} file(s). Backups saved.`
          : 'No matching occurrences found.',
        filesChanged,
        totalReplacements,
        changedPaths,
      });
    }

    // Default: create new file
    const { absPath, relPath } = resolveScopedPath(scope, body.path);
    if (!isTextFile(relPath)) {
      return NextResponse.json({ success: false, error: 'Unsupported file extension.' }, { status: 400 });
    }
    if (fs.existsSync(absPath)) {
      return NextResponse.json({ success: false, error: 'A file already exists at that path.' }, { status: 409 });
    }

    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, typeof body.content === 'string' ? body.content : '', 'utf8');

    await logAudit(db, {
      user,
      action: 'CREATE',
      entity_type: `${scope}_file`,
      entity_id: relPath,
      summary: `Created ${scope} file "${relPath}"`,
    });

    return NextResponse.json({
      success: true,
      message: `Created "${relPath}".`,
      path: relPath,
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(req) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get('scope') === 'backend' ? 'backend' : 'frontend';

  const { user, errorResponse } = await requireAuth(req, permissionForScope(scope));
  if (errorResponse) return errorResponse;

  try {
    const filePath = searchParams.get('path');
    const { absPath, relPath } = resolveScopedPath(scope, filePath);
    if (!fs.existsSync(absPath)) {
      return NextResponse.json({ success: false, error: 'File not found.' }, { status: 404 });
    }

    // Protect critical config files from accidental deletion
    if (['package.json', 'next.config.js', '.env', 'public/index.html'].includes(relPath)) {
      return NextResponse.json(
        { success: false, error: `"${relPath}" is a core file and cannot be deleted (you can edit it instead).` },
        { status: 400 }
      );
    }

    createBackup(relPath);
    fs.unlinkSync(absPath);

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'DELETE',
      entity_type: `${scope}_file`,
      entity_id: relPath,
      summary: `Deleted ${scope} file "${relPath}" (backup saved)`,
    });

    return NextResponse.json({ success: true, message: `Deleted "${relPath}" (backup saved).` });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
