/**
 * Real-Time Database Sync Engine for the Public Client Portal.
 * All data is fetched directly from the MySQL-backed backend API (/api/client/*).
 */

export const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5173';
export const BACKEND_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/client`
  : 'http://localhost:3000/api/client';

class AdminSyncService {
  constructor() {
    this.subscribers = new Set();
    this.data = {
      departments: [],
      recruitment: { jobs: [], applications: [] },
      announcements: [],
      documents: [],
      services: [],
    };

    if (typeof window !== 'undefined') {
      this.fetchFromBackend();
      this.startPolling();
    }
  }

  async fetchFromBackend() {
    try {
      const [vacRes, newsRes, docRes, servRes, deptRes] = await Promise.allSettled([
        fetch(`${BACKEND_URL}/vacancies`),
        fetch(`${BACKEND_URL}/news`),
        fetch(`${BACKEND_URL}/documents`),
        fetch(`${BACKEND_URL}/services`),
        fetch(`${BACKEND_URL}/departments`),
      ]);

      if (vacRes.status === 'fulfilled' && vacRes.value.ok) {
        const json = await vacRes.value.json();
        if (Array.isArray(json.data)) this.data.recruitment.jobs = json.data;
      }
      if (deptRes.status === 'fulfilled' && deptRes.value.ok) {
        const json = await deptRes.value.json();
        if (Array.isArray(json.data)) this.data.departments = json.data;
      }
      if (newsRes.status === 'fulfilled' && newsRes.value.ok) {
        const json = await newsRes.value.json();
        if (Array.isArray(json.data)) this.data.announcements = json.data;
      }
      if (docRes.status === 'fulfilled' && docRes.value.ok) {
        const json = await docRes.value.json();
        if (Array.isArray(json.data)) this.data.documents = json.data;
      }
      if (servRes.status === 'fulfilled' && servRes.value.ok) {
        const json = await servRes.value.json();
        if (Array.isArray(json.data)) this.data.services = json.data;
      }
      this.notify();
    } catch {
      // Backend unavailable; subscribers retain current state
    }
  }

  startPolling() {
    setInterval(() => {
      this.fetchFromBackend();
    }, 30000);

    window.addEventListener('focus', () => {
      this.fetchFromBackend();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.fetchFromBackend();
      }
    });
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    callback(this.data);
    return () => this.subscribers.delete(callback);
  }

  notify() {
    this.subscribers.forEach((cb) => {
      try {
        cb(this.data);
      } catch (e) {
        console.error(e);
      }
    });
  }

  getDepartments() {
    return (this.data.departments || []).map((d) => ({
      id: String(d.id),
      name: d.name,
      code: d.code || String(d.name || '').slice(0, 3).toUpperCase(),
      icon: d.icon || 'Building2',
      description: d.description || '',
      functions: Array.isArray(d.functions) ? d.functions : [],
      programmes: Array.isArray(d.programmes) ? d.programmes : [],
    }));
  }

  getJobs() {
    const depts = this.getDepartments();
    return (this.data.recruitment.jobs || []).map((j) => {
      const deptObj = depts.find((d) => Number(d.id) === Number(j.departmentId));
      return {
        id: j.id,
        title: j.title,
        departmentId: j.departmentId,
        department: deptObj?.name || j.department || 'Science & IT',
        deadline: j.deadline,
        status: j.status || 'OPEN',
        type: j.type || 'Full Time',
        level: j.level || 'Civil Service Scale',
        positions: j.positions || 1,
        description: j.description || '',
        requirements: Array.isArray(j.requirements) ? j.requirements : [],
      };
    });
  }

  getAnnouncements() {
    return (this.data.announcements || []).map((a) => ({
      id: a.id,
      title: typeof a.title === 'string' ? a.title : String(a.title || ''),
      content: Array.isArray(a.content)
        ? a.content.join('\n\n')
        : typeof a.content === 'string'
          ? a.content
          : a.summary || a.excerpt || '',
      targetAudience: a.targetAudience || 'ALL',
      postedBy: a.postedBy || 'HR Department Command',
      date: a.date || '',
      category: a.category || (a.targetAudience === 'PUBLIC' ? 'Public Notice' : 'Announcement'),
      readTime: a.readTime || '2 min read',
    }));
  }

  getDocuments() {
    return this.data.documents || [];
  }

  getServices() {
    return (this.data.services || []).filter(
      (s) => !s.status || s.status === 'PUBLISHED' || s.status === 'ACTIVE'
    );
  }

  async submitApplication({
    jobId,
    jobTitle,
    fullName,
    nationalId,
    email,
    phone,
    education,
    coverNote,
    resume,
    cvUrl,
    resumeSize,
    resumeType,
  }) {
    const resp = await fetch(`${BACKEND_URL}/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId,
        jobTitle,
        fullName,
        nationalId,
        email,
        phone,
        education,
        coverNote,
        resume: resume || '',
        cvUrl: cvUrl || '',
        resumeSize: resumeSize || 0,
        resumeType: resumeType || '',
      }),
    });

    const json = await resp.json().catch(() => null);
    if (!resp.ok) {
      throw new Error(json?.message || 'Unable to submit application.');
    }

    const created = {
      id: json?.data?.referenceNumber || '',
      jobId,
      jobTitle: json?.data?.jobTitle || jobTitle,
      fullName: json?.data?.fullName || fullName,
      nationalId,
      email,
      phone,
      appliedDate: json?.data?.appliedAt || new Date().toISOString(),
      status: json?.data?.status || 'PENDING',
    };

    this.data.recruitment.applications.unshift(created);
    this.notify();
    return created;
  }

  async trackApplication(query) {
    if (!query) return null;
    const clean = encodeURIComponent(String(query).trim());
    const resp = await fetch(`${BACKEND_URL}/applications/track/${clean}`);
    if (!resp.ok) return null;
    const json = await resp.json().catch(() => null);
    return json?.data || null;
  }
}

export const adminSync = new AdminSyncService();
