'use client';
import React from 'react';
import UsersSection from '@/components/admin/UsersSection';
import { useAdmin } from '@/components/admin/AdminShell';

export default function AdminUsersPage() {
  const { currentUser, refreshStats } = useAdmin();
  return <UsersSection currentUser={currentUser} refreshStats={refreshStats} />;
}
