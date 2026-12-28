/**
 * Fail-safe audit logging helper for admin actions.
 */
export async function logAudit(db, { user, action, entity_type, entity_id = null, summary = '' }) {
  try {
    await db.query(
      `INSERT INTO admin_audit_logs (user_id, username, user_role, action, entity_type, entity_id, summary)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        user?.id ?? null,
        user?.username || 'system',
        user?.role || 'public',
        String(action).toUpperCase().slice(0, 50),
        String(entity_type).toLowerCase().slice(0, 50),
        entity_id !== null && entity_id !== undefined ? String(entity_id).slice(0, 50) : null,
        String(summary).slice(0, 500),
      ]
    );
  } catch (err) {
    // Never break the main request if audit logging fails
    console.warn('Audit log write skipped:', err.message);
  }
}
