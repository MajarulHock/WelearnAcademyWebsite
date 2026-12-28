'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import DashboardSection from '@/components/admin/DashboardSection';
import { useAdmin } from '@/components/admin/AdminShell';

const SECTION_TO_PATH = {
  dashboard: '/admin',
  courses: '/admin/courses',
  bootcamps: '/admin/bootcamps',
  students: '/admin/students',
  about: '/admin/about',
  media: '/admin/media',
  designer: '/admin/designer',
  frontend_designer: '/admin/designer',
  theme: '/admin/theme',
  'layout-style': '/admin/layout-style',
  branding: '/admin/branding',
  backend: '/admin/settings',
  settings: '/admin/settings',
  db_explorer: '/admin/database-manager',
  users: '/admin/users',
  audit: '/admin/activity',
  activity: '/admin/activity',
  database: '/admin/system',
  system: '/admin/system',
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const { currentUser, stats, refreshStats } = useAdmin();

  return (
    <DashboardSection
      stats={stats}
      refreshStats={refreshStats}
      currentUser={currentUser}
      setActiveSection={(id) => router.push(SECTION_TO_PATH[id] || '/admin')}
      onOpenAddCourse={() => router.push('/admin/courses?add=1')}
    />
  );
}
