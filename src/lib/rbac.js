/**
 * WeLearn Academy - Role-Based Access Control (RBAC) Definitions
 * Shared safely between server API routes and client admin UI.
 */

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ACADEMIC_MANAGER: 'academic_manager',
  ADMISSIONS: 'admissions',
  CONTENT_EDITOR: 'content_editor',
  INSTRUCTOR: 'instructor',
  VIEWER: 'viewer',
};

export const ROLE_LIST = [
  ROLES.SUPER_ADMIN,
  ROLES.ACADEMIC_MANAGER,
  ROLES.ADMISSIONS,
  ROLES.CONTENT_EDITOR,
  ROLES.INSTRUCTOR,
  ROLES.VIEWER,
];

export const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard.view',
  COURSES_VIEW: 'courses.view',
  COURSES_CREATE: 'courses.create',
  COURSES_EDIT: 'courses.edit',
  COURSES_EDIT_CONTENT: 'courses.edit_content',
  COURSES_DELETE: 'courses.delete',
  BOOTCAMPS_VIEW: 'bootcamps.view',
  BOOTCAMPS_CREATE: 'bootcamps.create',
  BOOTCAMPS_EDIT: 'bootcamps.edit',
  BOOTCAMPS_EDIT_CONTENT: 'bootcamps.edit_content',
  BOOTCAMPS_DELETE: 'bootcamps.delete',
  STUDENTS_VIEW: 'students.view',
  STUDENTS_CREATE: 'students.create',
  STUDENTS_EDIT: 'students.edit',
  STUDENTS_EDIT_PROGRESS: 'students.edit_progress',
  STUDENTS_DELETE: 'students.delete',
  ABOUT_VIEW: 'about.view',
  ABOUT_EDIT: 'about.edit',
  MEDIA_UPLOAD: 'media.upload',
  USERS_MANAGE: 'users.manage',
  AUDIT_VIEW_ALL: 'audit.view_all',
  AUDIT_VIEW_OWN: 'audit.view_own',
  DATABASE_MANAGE: 'database.manage',
  DATABASE_QUERY: 'database.query',
  FILES_FRONTEND_MANAGE: 'files.frontend_manage',
  FILES_BACKEND_MANAGE: 'files.backend_manage',
};

export const ROLE_META = {
  [ROLES.SUPER_ADMIN]: {
    key: ROLES.SUPER_ADMIN,
    label: 'Super Admin',
    shortLabel: 'Super Admin',
    description: 'Full control over users, roles, database, system settings, content, and students.',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    icon: 'fluent-color:shield-checkmark-24',
    accent: '#e11d48',
    permissions: Object.values(PERMISSIONS),
  },
  [ROLES.ACADEMIC_MANAGER]: {
    key: ROLES.ACADEMIC_MANAGER,
    label: 'Academic Manager',
    shortLabel: 'Academic',
    description: 'Full CRUD on courses and bootcamps, media upload, and read-only student overview.',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-500',
    icon: 'fluent-color:book-open-24',
    accent: '#4f46e5',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.COURSES_VIEW,
      PERMISSIONS.COURSES_CREATE,
      PERMISSIONS.COURSES_EDIT,
      PERMISSIONS.COURSES_EDIT_CONTENT,
      PERMISSIONS.COURSES_DELETE,
      PERMISSIONS.BOOTCAMPS_VIEW,
      PERMISSIONS.BOOTCAMPS_CREATE,
      PERMISSIONS.BOOTCAMPS_EDIT,
      PERMISSIONS.BOOTCAMPS_EDIT_CONTENT,
      PERMISSIONS.BOOTCAMPS_DELETE,
      PERMISSIONS.STUDENTS_VIEW,
      PERMISSIONS.ABOUT_VIEW,
      PERMISSIONS.MEDIA_UPLOAD,
      PERMISSIONS.AUDIT_VIEW_OWN,
    ],
  },
  [ROLES.ADMISSIONS]: {
    key: ROLES.ADMISSIONS,
    label: 'Counselor / Admissions',
    shortLabel: 'Admissions',
    description: 'Manage student inquiries, demo requests, and enrollments with read-only course catalog.',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    icon: 'fluent-color:people-community-24',
    accent: '#059669',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.COURSES_VIEW,
      PERMISSIONS.BOOTCAMPS_VIEW,
      PERMISSIONS.STUDENTS_VIEW,
      PERMISSIONS.STUDENTS_CREATE,
      PERMISSIONS.STUDENTS_EDIT,
      PERMISSIONS.STUDENTS_DELETE,
      PERMISSIONS.ABOUT_VIEW,
      PERMISSIONS.AUDIT_VIEW_OWN,
    ],
  },
  [ROLES.CONTENT_EDITOR]: {
    key: ROLES.CONTENT_EDITOR,
    label: 'Content Editor',
    shortLabel: 'Editor',
    description: 'Update About page, hero banners, media uploads, and course/bootcamp descriptions & images.',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    icon: 'fluent-color:edit-24',
    accent: '#d97706',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.COURSES_VIEW,
      PERMISSIONS.COURSES_EDIT_CONTENT,
      PERMISSIONS.BOOTCAMPS_VIEW,
      PERMISSIONS.BOOTCAMPS_EDIT_CONTENT,
      PERMISSIONS.ABOUT_VIEW,
      PERMISSIONS.ABOUT_EDIT,
      PERMISSIONS.MEDIA_UPLOAD,
      PERMISSIONS.AUDIT_VIEW_OWN,
    ],
  },
  [ROLES.INSTRUCTOR]: {
    key: ROLES.INSTRUCTOR,
    label: 'Instructor / Mentor',
    shortLabel: 'Instructor',
    description: 'View courses, bootcamps, and students; update student progress % and learning status only.',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-500',
    icon: 'fluent-color:briefcase-24',
    accent: '#0284c7',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.COURSES_VIEW,
      PERMISSIONS.BOOTCAMPS_VIEW,
      PERMISSIONS.STUDENTS_VIEW,
      PERMISSIONS.STUDENTS_EDIT_PROGRESS,
      PERMISSIONS.ABOUT_VIEW,
      PERMISSIONS.AUDIT_VIEW_OWN,
    ],
  },
  [ROLES.VIEWER]: {
    key: ROLES.VIEWER,
    label: 'Viewer / Auditor',
    shortLabel: 'Viewer',
    description: 'Read-only visibility across dashboard, courses, students, bootcamps, about page, and activity logs.',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    dotClass: 'bg-slate-500',
    icon: 'fluent-color:content-view-24',
    accent: '#475569',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.COURSES_VIEW,
      PERMISSIONS.BOOTCAMPS_VIEW,
      PERMISSIONS.STUDENTS_VIEW,
      PERMISSIONS.ABOUT_VIEW,
      PERMISSIONS.AUDIT_VIEW_ALL,
    ],
  },
};

/**
 * Normalize legacy role labels (e.g., 'Administrator') to canonical RBAC role keys.
 */
export function normalizeRole(role) {
  if (!role) return ROLES.VIEWER;
  const r = String(role).trim().toLowerCase();
  if (r === 'administrator' || r === 'super admin' || r === 'super_admin' || r === 'admin') {
    return ROLES.SUPER_ADMIN;
  }
  if (r === 'academic_manager' || r === 'academic manager' || r === 'academic') {
    return ROLES.ACADEMIC_MANAGER;
  }
  if (r === 'admissions' || r === 'counselor' || r === 'counselor / admissions') {
    return ROLES.ADMISSIONS;
  }
  if (r === 'content_editor' || r === 'content editor' || r === 'editor') {
    return ROLES.CONTENT_EDITOR;
  }
  if (r === 'instructor' || r === 'mentor' || r === 'faculty' || r === 'instructor / mentor') {
    return ROLES.INSTRUCTOR;
  }
  if (r === 'viewer' || r === 'auditor' || r === 'viewer / auditor') {
    return ROLES.VIEWER;
  }
  return ROLES.VIEWER;
}

export function getRoleMeta(role) {
  const normalized = normalizeRole(role);
  return ROLE_META[normalized] || ROLE_META[ROLES.VIEWER];
}

export function getRolePermissions(role) {
  return getRoleMeta(role).permissions;
}

export function hasPermission(role, permission) {
  const perms = getRolePermissions(role);
  if (Array.isArray(permission)) {
    return permission.some((p) => perms.includes(p));
  }
  return perms.includes(permission);
}

export function isValidRole(role) {
  return ROLE_LIST.includes(role);
}
