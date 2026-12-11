/**
 * Real-Time Cross-Origin Data & Sync Engine with Admin Portal (http://localhost:5173/)
 * 
 * Provides:
 * 1. Two-way live synchronization between Client Portal (5174) and Admin Dashboard (5173).
 * 2. Real-time applicant registration into Admin Candidate Review registry.
 * 3. Real-time applicant tracking status reflection when Admin shortlists or rejects candidates.
 * 4. Real-time updates when Admin publishes vacancies, announcements, documents, or public services.
 * 5. Direct deep-linking to every administrative section on http://localhost:5173/.
 */

import { DOCUMENTS, SERVICES } from '../constants/data';

export const ADMIN_URL = 'http://localhost:5173';
export const BACKEND_URL = 'http://localhost:3000/api/client';

// Initial fallback records matching Admin's initial state
export const FALLBACK_DEPARTMENTS = [
  {
    id: 5,
    name: 'Cybersecurity & Quality Assurance',
    code: 'CQA',
    icon: 'ShieldCheck',
    description: 'Protecting regional public information systems, network defense, compliance audits, and data governance standards.',
    functions: [
      'Vulnerability assessments & continuous threat monitoring',
      'Civil service digital security compliance auditing',
      'Incident containment & computer emergency response',
      'Public data privacy & cybersecurity awareness'
    ],
    programmes: [
      'Zonal Critical Infrastructure Defense Initiative',
      'Secure E-Government Application Standard',
      'Cybersecurity Talent Apprenticeship'
    ]
  },
  {
    id: 4,
    name: 'Database & Cloud Administration',
    code: 'DCA',
    icon: 'Database',
    description: 'Managing enterprise data centers, cloud hosting platforms, high-availability public service registries, and disaster recovery.',
    functions: [
      'Relational and cloud database maintenance',
      'Disaster recovery planning & automated backups',
      'Data warehousing & analytics pipelines',
      'Citizen registry high-availability hosting'
    ],
    programmes: [
      'Regional Hybrid Cloud Migration Pilot',
      'Citizen Unified Data Exchange Platform',
      'Government Database Optimization Protocol'
    ]
  },
  {
    id: 1,
    name: 'Hadiya Science Information Technology',
    code: 'HSIT',
    icon: 'Building2',
    description: 'The executive IT backbone driving technological governance, institutional modernisation, research support, and woreda-level technical desks.',
    functions: [
      'Executive IT governance & strategic technology planning',
      'Institutional hardware & software licensing management',
      'Zonal and woreda connectivity infrastructure coordination',
      'Inter-departmental digital cooperation and technical advisory'
    ],
    programmes: [
      'Digital Hadiya Zonal Modernisation Roadmap',
      'Woreda Technology Enablement Centers',
      'Annual Science & Innovation Forum'
    ]
  },
  {
    id: 3,
    name: 'Network & Infrastructure',
    code: 'NET',
    icon: 'Wifi',
    description: 'Designing, operating, and expanding fiber-optic networks, wireless connectivity, and data communications across all zonal offices.',
    functions: [
      'Fiber-optic metropolitan area network (MAN) administration',
      'Public WiFi and government intranet connectivity',
      'Telecommunications and VoIP exchange management',
      'Network perimeter security & routing optimization'
    ],
    programmes: [
      'High-Speed Woreda Fiber Ring Project',
      'Public Service Center LAN Modernisation',
      'Resilient Power & Solar Backup for Telecom Hubs'
    ]
  },
  {
    id: 11,
    name: 'Software Engineering',
    code: 'SWE',
    icon: 'Code2',
    description: 'Developing high-impact digital public services, citizen-facing portals, administrative automation systems, and API integrations.',
    functions: [
      'Full-stack public web portal and mobile app development',
      'Modern automated workflow systems for zonal offices',
      'Secure REST & GraphQL API services development',
      'Continuous integration, deployment, and QA automation'
    ],
    programmes: [
      'E-Public Services Automation Programme',
      'Open Source Civil Technology Laboratory',
      'Regional Software Engineering Fellowship'
    ]
  }
];

export const FALLBACK_JOBS = [
  {
    id: 'JOB-001',
    title: 'Senior Full Stack Software Engineer',
    departmentId: 1,
    department: 'Software Engineering',
    deadline: '2026-12-27',
    status: 'OPEN',
    type: 'Full Time',
    level: 'Senior Professional',
    positions: 2,
    description: 'Develop institutional software using Node.js, React, and MySQL. Collaborate with the IT team to improve public services.',
    requirements: [
      'Degree in Computer Science, Software Engineering, or related technical field.',
      'Proficiency in React, modern JavaScript, Node.js, and relational databases.',
      'Experience in designing responsive web applications and secure REST APIs.'
    ]
  },
  {
    id: 'JOB-002',
    title: 'Network Infrastructure Administrator',
    departmentId: 3,
    department: 'Network & Infrastructure',
    deadline: '2026-11-21',
    status: 'OPEN',
    type: 'Full Time',
    level: 'Associate Specialist',
    positions: 1,
    description: 'Manage the regional network backbone, data center connections, and server infrastructure.',
    requirements: [
      'Degree or Advanced Diploma in Computer Networking, Telecommunications, or IT.',
      'Hands-on experience with Cisco / Mikrotik routers, switches, and VLAN routing.',
      'Familiarity with server virtualization and Linux system administration.'
    ]
  },
  {
    id: 'JOB-003',
    title: 'Cybersecurity Officer',
    departmentId: 5,
    department: 'Cybersecurity & Quality Assurance',
    deadline: '2026-10-20',
    status: 'OPEN',
    type: 'Full Time',
    level: 'Professional',
    positions: 1,
    description: 'Implement security policies, vulnerability auditing, and incident response across public systems.',
    requirements: [
      'Degree in Cybersecurity, Information Security, or Computer Science.',
      'Understanding of OWASP vulnerabilities, network penetration testing, and firewall policies.',
      'Industry certifications (Security+, CEH, or equivalent) preferred.'
    ]
  },
  {
    id: 'JOB-004',
    title: 'Full Stack Developer',
    departmentId: 11,
    department: 'Software Engineering',
    deadline: '2026-10-28',
    status: 'OPEN',
    type: 'Full Time',
    level: 'Associate',
    positions: 2,
    description: 'Build accessible web applications and maintain backend services and databases for department workflows.',
    requirements: [
      'BSc or Diploma in Computer Science, Information Technology, or relevant discipline.',
      'Demonstrated experience with HTML, CSS, modern JavaScript frameworks, and SQL.',
      'Strong problem-solving ability and team communication.'
    ]
  },
  {
    id: 'JOB-005',
    title: 'Senior Software Engineer',
    departmentId: 11,
    department: 'Software Engineering',
    deadline: '2026-11-05',
    status: 'OPEN',
    type: 'Full Time',
    level: 'Senior Professional',
    positions: 1,
    description: 'Design, build, and maintain software systems. Support code reviews and mentor junior developers.',
    requirements: [
      '5+ years in production software engineering and system architecture.',
      'Expertise in scalable web architectures and secure API integrations.',
      'Commitment to clean code, testing, and documentation standards.'
    ]
  }
];

export const FALLBACK_ANNOUNCEMENTS = [
  {
    id: 'ANN-001',
    title: 'Welcome to Hadiya Science & IT Department HRMS',
    content: 'The department is pleased to launch our comprehensive HRMS portal for staff management, recruitment tracking, attendance, and payroll services.',
    targetAudience: 'ALL',
    postedBy: 'Besufekad Ermias',
    date: '2026-10-22',
    category: 'Announcement',
    readTime: '2 min read'
  },
  {
    id: 'ANN-002',
    title: 'Mandatory Password Reset on First Login',
    content: 'All employees logging in with initial HR-provided credentials must update their password immediately via the Employee Portal.',
    targetAudience: 'EMPLOYEES',
    postedBy: 'Besufekad Ermias',
    date: '2026-10-22',
    category: 'Policy',
    readTime: '1 min read'
  },
  {
    id: 'ANN-003',
    title: '2026 Q4 IT Positions Open for Application',
    content: 'Qualified applicants can view open positions and application details on our public website. Merit-based civil service evaluation applies to all listings.',
    targetAudience: 'PUBLIC',
    postedBy: 'Besufekad Ermias',
    date: '2026-10-22',
    category: 'Recruitment',
    readTime: '3 min read'
  }
];

class AdminSyncService {
  constructor() {
    this.bridgeIframe = null;
    this.bridgeReady = false;
    this.subscribers = new Set();
    this.pendingRequests = new Map();
    this.reqCounter = 0;
    this.data = {
      departments: FALLBACK_DEPARTMENTS,
      recruitment: { jobs: FALLBACK_JOBS, applications: [] },
      announcements: FALLBACK_ANNOUNCEMENTS,
      documents: DOCUMENTS,
      services: SERVICES,
    };

    if (typeof window !== 'undefined') {
      this.initLocalCache();
      this.fetchFromBackend();
      this.initBridge();
      this.setupStorageListener();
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
    } catch (e) {
      // Backend offline fallback handled gracefully
    }
  }

  initLocalCache() {
    try {
      const savedRecruit = localStorage.getItem('hrms_recruitment');
      if (savedRecruit) {
        const parsed = JSON.parse(savedRecruit);
        if (parsed.jobs && parsed.jobs.length) this.data.recruitment.jobs = parsed.jobs;
        if (parsed.applications) this.data.recruitment.applications = parsed.applications;
      }
      const savedDepts = localStorage.getItem('hrms_departments');
      if (savedDepts) {
        const parsed = JSON.parse(savedDepts);
        if (parsed.length) this.data.departments = parsed;
      }
      const savedAnnounce = localStorage.getItem('hrms_announcements');
      if (savedAnnounce) {
        const parsed = JSON.parse(savedAnnounce);
        if (parsed.length) this.data.announcements = parsed;
      }
      const savedDocs = localStorage.getItem('hrms_documents');
      if (savedDocs) {
        this.data.documents = JSON.parse(savedDocs);
      }
      const savedServ = localStorage.getItem('hrms_services');
      if (savedServ) {
        this.data.services = JSON.parse(savedServ);
      }
    } catch (e) {
      console.warn('[AdminSync] Cache read error:', e);
    }
  }

  initBridge() {
    window.addEventListener('message', (event) => {
      const { type, payload, reqId } = event.data || {};
      if (type === 'HRMS_BRIDGE_READY') {
        this.bridgeReady = true;
        this.requestAll();
      } else if (type === 'HRMS_ALL_DATA' || type === 'HRMS_SYNC_PUSH') {
        this.handleSyncData(payload);
        if (reqId && this.pendingRequests.has(reqId)) {
          this.pendingRequests.get(reqId)(payload);
          this.pendingRequests.delete(reqId);
        }
      } else if (type === 'HRMS_APPLICATION_ADDED') {
        if (reqId && this.pendingRequests.has(reqId)) {
          this.pendingRequests.get(reqId)(payload);
          this.pendingRequests.delete(reqId);
        }
        this.requestAll();
      }
    });

    // Mount invisible iframe
    const mountIframe = () => {
      if (this.bridgeIframe || typeof document === 'undefined') return;
      const iframe = document.createElement('iframe');
      iframe.id = 'hrms-admin-bridge';
      iframe.src = `${ADMIN_URL}/hrms-bridge.html`;
      iframe.style.display = 'none';
      iframe.style.width = '0px';
      iframe.style.height = '0px';
      iframe.style.border = 'none';
      iframe.onload = () => {
        this.bridgeReady = true;
        this.requestAll();
      };
      document.body.appendChild(iframe);
      this.bridgeIframe = iframe;
    };

    if (document.readyState === 'complete') {
      mountIframe();
    } else {
      window.addEventListener('load', mountIframe);
    }

    // Real-time polling heartbeat (every 3 seconds) + tab focus sync
    setInterval(() => {
      this.fetchFromBackend();
      this.requestAll();
    }, 3000);

    window.addEventListener('focus', () => {
      this.fetchFromBackend();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.fetchFromBackend();
      }
    });
  }

  setupStorageListener() {
    window.addEventListener('storage', (e) => {
      if (e.key && e.key.startsWith('hrms_')) {
        this.initLocalCache();
        this.notify();
      }
    });
  }

  requestAll() {
    if (!this.bridgeIframe || !this.bridgeIframe.contentWindow) return;
    try {
      this.bridgeIframe.contentWindow.postMessage({ type: 'HRMS_GET_ALL' }, '*');
    } catch (e) {
      // Cross-origin restriction fallback
    }
  }

  handleSyncData(raw) {
    if (!raw) return;
    let changed = false;

    if (raw.hrms_departments && Array.isArray(raw.hrms_departments)) {
      this.data.departments = raw.hrms_departments;
      try { localStorage.setItem('hrms_departments', JSON.stringify(raw.hrms_departments)); } catch {}
      changed = true;
    }

    if (raw.hrms_recruitment) {
      if (raw.hrms_recruitment.jobs) {
        this.data.recruitment.jobs = raw.hrms_recruitment.jobs;
      }
      if (raw.hrms_recruitment.applications) {
        this.data.recruitment.applications = raw.hrms_recruitment.applications;
      }
      try { localStorage.setItem('hrms_recruitment', JSON.stringify(raw.hrms_recruitment)); } catch {}
      changed = true;
    }

    if (raw.hrms_announcements && Array.isArray(raw.hrms_announcements)) {
      this.data.announcements = raw.hrms_announcements;
      try { localStorage.setItem('hrms_announcements', JSON.stringify(raw.hrms_announcements)); } catch {}
      changed = true;
    }

    if (raw.hrms_documents && Array.isArray(raw.hrms_documents)) {
      this.data.documents = raw.hrms_documents;
      try { localStorage.setItem('hrms_documents', JSON.stringify(raw.hrms_documents)); } catch {}
      changed = true;
    }

    if (raw.hrms_services && Array.isArray(raw.hrms_services)) {
      this.data.services = raw.hrms_services;
      try { localStorage.setItem('hrms_services', JSON.stringify(raw.hrms_services)); } catch {}
      changed = true;
    }

    if (changed) {
      this.notify();
    }
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    callback(this.data);
    return () => this.subscribers.delete(callback);
  }

  notify() {
    this.subscribers.forEach((cb) => {
      try { cb(this.data); } catch (e) { console.error(e); }
    });
  }

  // --- Public API Methods ---

  getDepartments() {
    const adminDepts = this.data.departments.length ? this.data.departments : FALLBACK_DEPARTMENTS;
    return adminDepts.map((d, index) => {
      const fallback = FALLBACK_DEPARTMENTS.find(f => f.id === d.id || f.name.toLowerCase() === d.name.toLowerCase()) || FALLBACK_DEPARTMENTS[index % FALLBACK_DEPARTMENTS.length];
      return {
        id: String(d.id || fallback.id),
        name: d.name,
        code: d.code || fallback.code,
        icon: fallback.icon || 'Building2',
        description: d.description || fallback.description,
        functions: fallback.functions || [
          'Operations coordination and policy analysis',
          'Digital technology standards and support',
          'Capacity building and technical advisory'
        ],
        programmes: fallback.programmes || [
          'Zonal Service Modernisation Initiative',
          'Community Technical Support Desk'
        ]
      };
    });
  }

  getJobs() {
    const depts = this.getDepartments();
    const jobsList = (this.data.recruitment.jobs && this.data.recruitment.jobs.length)
      ? this.data.recruitment.jobs
      : FALLBACK_JOBS;

    return jobsList.map(j => {
      const deptObj = depts.find(d => Number(d.id) === Number(j.departmentId)) || { name: j.department || 'Science & IT' };
      const fallback = FALLBACK_JOBS.find(f => f.id === j.id) || {};
      return {
        id: j.id,
        title: j.title,
        departmentId: j.departmentId,
        department: deptObj.name,
        deadline: j.deadline,
        status: j.status || 'OPEN',
        type: fallback.type || 'Full Time',
        level: fallback.level || 'Civil Service Scale',
        positions: fallback.positions || 1,
        description: j.description || fallback.description || 'Public service vacancy at Hadiya Zone Science and Technology Department.',
        requirements: fallback.requirements || [
          'Relevant degree or technical diploma in designated field.',
          'Commitment to public service merit and professional excellence.',
          'Strong analytical, problem-solving, and collaboration skills.'
        ]
      };
    });
  }

  getAnnouncements() {
    const list = this.data.announcements.length ? this.data.announcements : FALLBACK_ANNOUNCEMENTS;
    return list.map(a => ({
      id: a.id,
      title: typeof a.title === 'string' ? a.title : String(a.title || ''),
      content: Array.isArray(a.content) ? a.content.join('\n\n') : (typeof a.content === 'string' ? a.content : (a.summary || a.excerpt || '')),
      targetAudience: a.targetAudience || 'ALL',
      postedBy: a.postedBy || 'HR Department Command',
      date: a.date || '2026-10-22',
      category: a.category || (a.targetAudience === 'PUBLIC' ? 'Public Notice' : 'Official HR Notice'),
      readTime: a.readTime || '2 min read'
    }));
  }

  getDocuments() {
    return this.data.documents || [];
  }

  getServices() {
    return (this.data.services || []).filter(s => !s.status || s.status === 'PUBLISHED' || s.status === 'ACTIVE');
  }

  /**
   * Submit an application directly into Admin recruitment registry
   */
  async submitApplication({ jobId, jobTitle, fullName, nationalId, email, phone, education, coverNote, resume, cvUrl, resumeSize, resumeType }) {
    const id = 'APP-' + Math.floor(1000 + Math.random() * 9000);
    const today = new Date().toISOString().split('T')[0];

    const applicationPayload = {
      id,
      jobId: jobId || 'JOB-001',
      jobTitle: jobTitle || 'Civil Service Role',
      fullName,
      nationalId,
      email,
      phone,
      appliedDate: today,
      status: 'PENDING',
      education: education || 'BSc / BA Degree',
      coverNote: coverNote || '',
      resume: resume || '',
      cvUrl: cvUrl || '',
      credentialsUrl: cvUrl || '',
      resumeSize: resumeSize || 0,
      resumeType: resumeType || '',
    };

    // 1. Check local duplicate before dispatching
    if (!this.data.recruitment.applications) this.data.recruitment.applications = [];
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedNationalId = String(nationalId || '').trim();
    const localDuplicate = this.data.recruitment.applications.find(
      (app) =>
        String(app.jobId) === String(applicationPayload.jobId) &&
        ((normalizedEmail && String(app.email || '').trim().toLowerCase() === normalizedEmail) ||
          (normalizedNationalId && String(app.nationalId || '').trim() === normalizedNationalId))
    );
    if (localDuplicate) {
      throw new Error('You have already submitted an application for this vacancy.');
    }

    // 2. Dispatch to Client Backend API on port 3000
    try {
      const resp = await fetch(`${BACKEND_URL}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: jobId || 'JOB-001',
          jobTitle: jobTitle || 'Civil Service Role',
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
      if (!resp.ok) {
        const errJson = await resp.json().catch(() => null);
        throw new Error(errJson?.message || 'Unable to submit application.');
      }
      const json = await resp.json();
      if (json.data && json.data.referenceNumber) {
        applicationPayload.id = json.data.referenceNumber;
      }
    } catch (e) {
      if (e instanceof Error && !/Failed to fetch|NetworkError/i.test(e.message)) {
        throw e;
      }
    }

    // 3. Store in local state after server acceptance (or offline fallback)
    this.data.recruitment.applications.unshift(applicationPayload);
    try {
      localStorage.setItem('hrms_recruitment', JSON.stringify(this.data.recruitment));
    } catch {}

    // 2. Also save in portal_applications for legacy tracker support
    try {
      const portal = JSON.parse(localStorage.getItem('portal_applications') || '{}');
      portal[id] = {
        jobTitle: applicationPayload.jobTitle,
        fullName: applicationPayload.fullName,
        nationalId: applicationPayload.nationalId,
        appliedAt: new Date().toISOString(),
        status: 'PENDING'
      };
      localStorage.setItem('portal_applications', JSON.stringify(portal));
    } catch {}

    // 3. Send to Admin bridge if online
    if (this.bridgeIframe && this.bridgeIframe.contentWindow) {
      try {
        this.bridgeIframe.contentWindow.postMessage({
          type: 'HRMS_ADD_APPLICATION',
          payload: applicationPayload
        }, '*');
      } catch (err) {
        console.warn('[AdminSync] Bridge dispatch warning:', err);
      }
    }

    this.notify();
    return applicationPayload;
  }

  /**
   * Real-time track application status by Reference ID or National ID
   */
  trackApplication(query) {
    if (!query) return null;
    const clean = query.trim().toUpperCase();
    const rawClean = query.trim();

    // Check in-memory / Admin applications first
    const apps = this.data.recruitment.applications || [];
    let match = apps.find(a => 
      (a.id && a.id.toUpperCase() === clean) ||
      (a.nationalId && a.nationalId.trim() === rawClean)
    );

    if (match) {
      return {
        id: match.id,
        fullName: match.fullName,
        nationalId: match.nationalId,
        jobTitle: match.jobTitle || 'Zonal Civil Service Specialist',
        status: match.status === 'SHORTLISTED' 
          ? 'Shortlisted for Written Exam & Interview'
          : match.status === 'REJECTED'
          ? 'Application Reviewed - Not Selected'
          : match.status === 'HIRED'
          ? 'Selected / Onboarding Scheduled'
          : 'Application Received / Under Review',
        stage: match.status === 'SHORTLISTED' ? 2 : match.status === 'HIRED' ? 4 : 0,
        appliedAt: match.appliedDate || new Date().toISOString(),
        scheduledDate: match.status === 'SHORTLISTED' 
          ? 'Exam Scheduled at Zonal IT Hall' 
          : 'Pending initial credentials verification',
        department: 'Science & Technology Department'
      };
    }

    // Check portal_applications fallback
    try {
      const stored = JSON.parse(localStorage.getItem('portal_applications') || '{}');
      let found = stored[clean];
      if (!found) {
        found = Object.values(stored).find(a => a.nationalId && a.nationalId.trim() === rawClean);
      }
      if (found) {
        return {
          id: clean,
          fullName: found.fullName,
          nationalId: found.nationalId,
          jobTitle: found.jobTitle,
          status: found.status || 'Application Received / Under Review',
          stage: 0,
          appliedAt: found.appliedAt,
          scheduledDate: 'Pending initial credentials verification',
          department: 'Science & Technology Department'
        };
      }
    } catch {}

    // Demo reference matches
    if (clean === 'HZ-1042' || rawClean === '234567') {
      return {
        id: 'HZ-1042',
        jobTitle: 'ICT & Digital Services Expert',
        fullName: 'Dawit Mengistu',
        nationalId: '234567',
        appliedAt: '2026-10-28T09:30:00Z',
        status: 'Shortlisted for Written Exam',
        stage: 2,
        scheduledDate: 'Nov 18, 2026 at Zonal IT Hall',
        department: 'Digital Transformation'
      };
    }

    return null;
  }
}

export const adminSync = new AdminSyncService();

