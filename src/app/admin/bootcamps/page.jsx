'use client';
import React from 'react';
import BootcampsSection from '@/components/admin/BootcampsSection';
import { useAdmin } from '@/components/admin/AdminShell';

export default function AdminBootcampsPage() {
  const { currentUser, refreshStats } = useAdmin();
  return <BootcampsSection refreshStats={refreshStats} currentUser={currentUser} />;
}
