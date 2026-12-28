'use client';
import React from 'react';
import AboutSection from '@/components/admin/AboutSection';
import { useAdmin } from '@/components/admin/AdminShell';

export default function AdminAboutPage() {
  const { currentUser } = useAdmin();
  return <AboutSection currentUser={currentUser} />;
}
