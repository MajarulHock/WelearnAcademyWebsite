'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DisabledDbManagerPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/admin');
  }, [router]);
  return (
    <div className="admin-card p-10 text-center space-y-2">
      <div className="text-base font-extrabold text-slate-900">Section Disabled</div>
      <p className="text-xs text-slate-500">Direct database record editing has been disabled to protect your live system. Redirecting to Dashboard...</p>
    </div>
  );
}
