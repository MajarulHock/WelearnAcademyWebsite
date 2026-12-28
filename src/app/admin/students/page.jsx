'use client';
import React from 'react';
import StudentsSection from '@/components/admin/StudentsSection';
import { useAdmin } from '@/components/admin/AdminShell';

export default function AdminStudentsPage() {
  const { currentUser, refreshStats } = useAdmin();
  return <StudentsSection refreshStats={refreshStats} currentUser={currentUser} />;
}
