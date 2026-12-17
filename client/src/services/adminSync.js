export const ADMIN_URL = 'http://localhost:5173';
export const BACKEND_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '') + '/client';

const publicLists = {
  departments: '/departments',
  jobs: '/vacancies',
  announcements: '/news',
  documents: '/documents',
  services: '/services',
};

class AdminSyncService {
  constructor() {
    this.subscribers = new Set();
    this.data = { departments: [], jobs: [], announcements: [], documents: [], services: [] };
    this.refreshing = false;

    if (typeof window !== 'undefined') {
      const refresh = () => this.fetchFromBackend();
      refresh();
      window.setInterval(refresh, 3000);
      window.addEventListener('focus', refresh);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') refresh();
      });
    }
  }

  async fetchFromBackend() {
    if (this.refreshing) return;
    this.refreshing = true;
    try {
      const results = await Promise.allSettled(Object.entries(publicLists).map(async ([key, route]) => {
        const response = await fetch(BACKEND_URL + route, {
          cache: 'no-store', signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) return;
        const { data } = await response.json();
        if (!Array.isArray(data)) return;
        this.data[key] = key === 'announcements' ? data.filter(item => item.targetAudience === 'PUBLIC') : data;
      }));
      if (results.some(result => result.status === 'fulfilled')) {
        for (const notify of this.subscribers) notify();
      }
    } finally {
      this.refreshing = false;
    }
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    callback();
    return () => this.subscribers.delete(callback);
  }

  getDepartments() {
    return this.data.departments.map(department => ({
      ...department,
      id: String(department.id),
      icon: department.icon || 'Building2',
      functions: department.functions || [],
      programmes: department.programmes || [],
    }));
  }

  getJobs() {
    return this.data.jobs;
  }

  getAnnouncements() {
    return this.data.announcements;
  }

  getDocuments() {
    return this.data.documents;
  }

  getServices() {
    return this.data.services.filter(service => !service.status || ['ACTIVE', 'PUBLISHED'].includes(service.status));
  }

  async submitApplication(application) {
    const response = await fetch(BACKEND_URL + '/applications', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(application),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Unable to submit application.');
    return { ...result.data, referenceCode: result.data.referenceNumber };
  }
}

export const adminSync = new AdminSyncService();
