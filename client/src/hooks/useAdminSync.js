import { useState, useEffect } from 'react';
import { adminSync, ADMIN_URL } from '@/services/adminSync';

export function useAdminSync() {
  const [data, setData] = useState(() => ({
    departments: adminSync.getDepartments(),
    jobs: adminSync.getJobs(),
    announcements: adminSync.getAnnouncements(),
    documents: adminSync.getDocuments(),
    services: adminSync.getServices(),
  }));

  useEffect(() => {
    const unsubscribe = adminSync.subscribe(() => {
      setData({
        departments: adminSync.getDepartments(),
        jobs: adminSync.getJobs(),
        announcements: adminSync.getAnnouncements(),
        documents: adminSync.getDocuments(),
        services: adminSync.getServices(),
      });
    });
    return unsubscribe;
  }, []);

  return {
    ...data,
    adminUrl: ADMIN_URL,
    submitApplication: adminSync.submitApplication.bind(adminSync),
    trackApplication: adminSync.trackApplication.bind(adminSync),
  };
}

