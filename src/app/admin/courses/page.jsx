'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import CoursesSection from '@/components/admin/CoursesSection';
import { useAdmin } from '@/components/admin/AdminShell';

function CoursesPageInner() {
  const { currentUser, refreshStats } = useAdmin();
  const searchParams = useSearchParams();
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setShowAddModal(true);
    }
  }, [searchParams]);

  return (
    <CoursesSection
      showAddModal={showAddModal}
      setShowAddModal={setShowAddModal}
      refreshStats={refreshStats}
      currentUser={currentUser}
    />
  );
}

export default function AdminCoursesPage() {
  return (
    <Suspense fallback={null}>
      <CoursesPageInner />
    </Suspense>
  );
}
