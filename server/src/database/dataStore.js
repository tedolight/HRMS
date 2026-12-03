import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

// Initial seed data based on the client portal and department structure
const INITIAL_DATA = {
  vacancies: [
    {
      id: 'JOB-001',
      title: 'Senior Full Stack Software Engineer',
      departmentId: 11,
      department: 'Software Engineering',
      type: 'Full Time',
      level: 'Senior Professional',
      positions: 2,
      deadline: '2026-12-27',
      status: 'OPEN',
      description: 'Develop institutional software using Node.js, React, and MySQL. Collaborate with the IT team to improve public services.',
      requirements: [
        'Degree in Computer Science, Software Engineering, or related technical field.',
        'Proficiency in React, modern JavaScript, Node.js, and relational databases.',
        'Experience in designing responsive web applications and secure REST APIs.',
      ],
      postedAt: '2026-10-15',
    },
    {
      id: 'JOB-002',
      title: 'Network Infrastructure Administrator',
      departmentId: 3,
      department: 'Network & Infrastructure',
      type: 'Full Time',
      level: 'Associate Specialist',
      positions: 1,
      deadline: '2026-11-21',
      status: 'OPEN',
      description: 'Manage the regional network backbone, data center connections, and server infrastructure across zonal offices.',
      requirements: [
        'Degree or Advanced Diploma in Computer Networking, Telecommunications, or IT.',
        'Hands-on experience with Cisco / Mikrotik routers, switches, and VLAN routing.',
        'Familiarity with server virtualization and Linux system administration.',
      ],
      postedAt: '2026-10-18',
    },
    {
      id: 'JOB-003',
      title: 'Cybersecurity Officer',
      departmentId: 5,
      department: 'Cybersecurity & Quality Assurance',
      type: 'Full Time',
      level: 'Professional',
      positions: 1,
      deadline: '2026-10-20',
      status: 'OPEN',
      description: 'Implement security policies, vulnerability auditing, and incident response across public systems.',
      requirements: [
        'Degree in Cybersecurity, Information Security, or Computer Science.',
        'Understanding of OWASP vulnerabilities, network penetration testing, and firewall policies.',
        'Industry certifications (Security+, CEH, or equivalent) preferred.',
      ],
      postedAt: '2026-10-10',
    },
    {
      id: 'JOB-004',
      title: 'Full Stack Developer',
      departmentId: 11,
      department: 'Software Engineering',
      type: 'Full Time',
      level: 'Associate',
      positions: 2,
      deadline: '2026-10-28',
      status: 'OPEN',
      description: 'Build accessible web applications and maintain backend services and databases for department workflows.',
      requirements: [
        'BSc or Diploma in Computer Science, Information Technology, or relevant discipline.',
        'Demonstrated experience with HTML, CSS, modern JavaScript frameworks, and SQL.',
        'Strong problem-solving ability and team communication.',
      ],
      postedAt: '2026-10-14',
    },
    {
      id: 'JOB-005',
      title: 'Senior Software Engineer',
      departmentId: 11,
      department: 'Software Engineering',
      type: 'Full Time',
      level: 'Senior Professional',
      positions: 1,
      deadline: '2026-11-05',
      status: 'OPEN',
      description: 'Design, build, and maintain software systems. Support code reviews and mentor junior developers.',
      requirements: [
        '5+ years in production software engineering and system architecture.',
        'Expertise in scalable web architectures and secure API integrations.',
        'Commitment to clean code, testing, and documentation standards.',
      ],
      postedAt: '2026-10-01',
    },
  ],

  departments: [
    {
      id: '5',
      name: 'Cybersecurity & Quality Assurance',
      code: 'CQA',
      icon: 'ShieldCheck',
      description: 'Protecting regional public information systems, network defense, compliance audits, and data governance standards.',
      functions: [
        'Vulnerability assessments & continuous threat monitoring',
        'Civil service digital security compliance auditing',
        'Incident containment & computer emergency response',
        'Public data privacy & cybersecurity awareness',
      ],
      programmes: [
        'Zonal Critical Infrastructure Defense Initiative',
        'Secure E-Government Application Standard',
        'Cybersecurity Talent Apprenticeship',
      ],
    },
    {
      id: '4',
      name: 'Database & Cloud Administration',
      code: 'DCA',
      icon: 'Database',
      description: 'Managing enterprise data centers, cloud hosting platforms, high-availability public service registries, and disaster recovery.',
      functions: [
        'Relational and cloud database maintenance',
        'Disaster recovery planning & automated backups',
        'Data warehousing & analytics pipelines',
        'Citizen registry high-availability hosting',
      ],
      programmes: [
        'Regional Hybrid Cloud Migration Pilot',
        'Citizen Unified Data Exchange Platform',
        'Government Database Optimization Protocol',
      ],
    },
    {
      id: '1',
      name: 'Hadiya Science Information Technology',
      code: 'HSIT',
      icon: 'Building2',
      description: 'The executive IT backbone driving technological governance, institutional modernisation, research support, and woreda-level technical desks.',
      functions: [
        'Executive IT governance & strategic technology planning',
        'Institutional hardware & software licensing management',
        'Zonal and woreda connectivity infrastructure coordination',
        'Inter-departmental digital cooperation and technical advisory',
      ],
      programmes: [
        'Digital Hadiya Zonal Modernisation Roadmap',
        'Woreda Technology Enablement Centers',
        'Annual Science & Innovation Forum',
      ],
    },
    {
      id: '3',
      name: 'Network & Infrastructure',
      code: 'NET',
      icon: 'Wifi',
      description: 'Designing, operating, and expanding fiber-optic networks, wireless connectivity, and data communications across all zonal offices.',
      functions: [
        'Fiber-optic metropolitan area network (MAN) administration',
        'Public WiFi and government intranet connectivity',
        'Telecommunications and VoIP exchange management',
        'Network perimeter security & routing optimization',
      ],
      programmes: [
        'High-Speed Woreda Fiber Ring Project',
        'Public Service Center LAN Modernisation',
        'Resilient Power & Solar Backup for Telecom Hubs',
      ],
    },
    {
      id: '11',
      name: 'Software Engineering',
      code: 'SWE',
      icon: 'Code2',
      description: 'Developing high-impact digital public services, citizen-facing portals, administrative automation systems, and API integrations.',
      functions: [
        'Full-stack public web portal and mobile app development',
        'Modern automated workflow systems for zonal offices',
        'Secure REST & GraphQL API services development',
        'Continuous integration, deployment, and QA automation',
      ],
      programmes: [
        'E-Public Services Automation Programme',
        'Open Source Civil Technology Laboratory',
        'Regional Software Engineering Fellowship',
      ],
    },
  ],

  applications: [
    {
      id: 'HZ-1042',
      jobId: 'JOB-004',
      jobTitle: 'ICT & Digital Services Expert',
      fullName: 'Dawit Mengistu',
      nationalId: '234567',
      email: 'dawit.m@example.gov.et',
      phone: '+251 911 234 567',
      education: 'BSc / BA Degree',
      coverNote: 'Experienced in public digital service platforms and full-stack modernization.',
      appliedAt: '2026-10-28T09:30:00Z',
      status: 'Shortlisted for Written Exam',
      stage: 2,
      scheduledDate: 'Nov 18, 2026 at Zonal IT Hall',
      department: 'Software Engineering',
    },
    {
      id: 'HZ-2891',
      jobId: 'JOB-001',
      jobTitle: 'Research & Innovation Officer',
      fullName: 'Sara Haile',
      nationalId: '891024',
      email: 'sara.h@example.gov.et',
      phone: '+251 912 345 678',
      education: 'MSc / MA Degree',
      coverNote: 'Dedicated to technological research and public science projects.',
      appliedAt: '2026-10-15T11:00:00Z',
      status: 'Documents Verified / Under Final Review',
      stage: 1,
      scheduledDate: 'Reviewing academic credentials',
      department: 'Hadiya Science Information Technology',
    },
  ],

  news: [
    {
      id: 'ANN-001',
      title: 'Welcome to Hadiya Science & IT Department HRMS',
      category: 'Announcement',
      date: '2026-10-22',
      author: 'Besufekad Ermias',
      excerpt: 'The department is pleased to launch our comprehensive HRMS portal for staff management, recruitment tracking, attendance, and payroll services.',
      content: [
        'The Hadiya Zone Science and Technology Department has officially unveiled its new integrated portal, consolidating citizen-facing services, civil service career registries, and real-time application screening.',
        'Citizens and candidates can now monitor application stages directly using authenticated reference numbers or national identifiers.',
      ],
      readTime: '2 min read',
    },
    {
      id: 'ANN-002',
      title: 'Mandatory Password Reset on First Login',
      category: 'Policy',
      date: '2026-10-22',
      author: 'Besufekad Ermias',
      excerpt: 'All employees logging in with initial HR-provided credentials must update their password immediately via the Employee Portal.',
      content: [
        'In line with regional cybersecurity directives, institutional credentials must be renewed upon initial system entry.',
        'Two-factor authentication and role-based access controls remain active across all operational directorates.',
      ],
      readTime: '1 min read',
    },
    {
      id: 'ANN-003',
      title: '2026 Q4 IT Positions Open for Application',
      category: 'Recruitment',
      date: '2026-10-22',
      author: 'Besufekad Ermias',
      excerpt: 'Qualified applicants can view open positions and application details on our public website. Merit-based civil service evaluation applies to all listings.',
      content: [
        'The Department is expanding its technical workforce to support woreda-level digital infrastructure and citizen service portals.',
        'Applications are submitted online without login requirements to facilitate maximum inclusion and merit transparency.',
      ],
      readTime: '3 min read',
    },
    {
      id: 'NEWS-004',
      title: 'Hadiya Zone Launches Woreda Digital Connectivity Expansion',
      category: 'Press Release',
      date: '2026-10-12',
      author: 'Zonal Communications',
      excerpt: 'High-speed fiber-optic deployment reaches 14 additional woreda administrative centers, accelerating paperless government workflow.',
      content: [
        'The infrastructure initiative connects primary schools, administrative councils, and health centers to the regional high-speed backbone.',
      ],
      readTime: '3 min read',
    },
  ],

  documents: [
    {
      id: 'DOC-001',
      name: 'Civil Service Employee Regulations & Code of Conduct',
      category: 'Policies',
      type: 'PDF',
      size: '2.4 MB',
      date: '2026-10-24',
      downloads: 1420,
      description: 'Official regulations and ethical standards governing civil servants in Hadiya Zone.',
      downloadUrl: '/downloads/DOC-001.pdf',
    },
    {
      id: 'DOC-002',
      name: 'Standard Job Application Supplementary Form',
      category: 'Forms',
      type: 'PDF',
      size: '850 KB',
      date: '2026-10-18',
      downloads: 980,
      description: 'Supplementary declaration form for civil service vacancy applicants.',
      downloadUrl: '/downloads/DOC-002.pdf',
    },
    {
      id: 'DOC-003',
      name: 'Citizen Service Delivery Charter 2026/2027',
      category: 'Charters',
      type: 'PDF',
      size: '1.9 MB',
      date: '2026-09-30',
      downloads: 2150,
      description: 'Timeframes, resolution SLAs, and public commitment metrics for all zonal services.',
      downloadUrl: '/downloads/DOC-003.pdf',
    },
    {
      id: 'DOC-004',
      name: 'Technology Innovation Grant Application Guidelines',
      category: 'Guidelines',
      type: 'PDF',
      size: '3.1 MB',
      date: '2026-09-15',
      downloads: 740,
      description: 'Eligibility criteria and review processes for research funding applicants.',
      downloadUrl: '/downloads/DOC-004.pdf',
    },
  ],

  services: [
    {
      id: 'SRV-001',
      name: 'Research Grant Application',
      category: 'Research',
      timeframe: '15 working days',
      description: 'Apply for government-funded research grants to support scientific studies, pilot projects, and innovation initiatives aligned with national development priorities.',
      requirements: [
        'Valid institutional affiliation or registered organisation',
        'Detailed research proposal with budget breakdown',
        'Ethical clearance certificate (if applicable)',
        'Curriculum vitae of principal investigator',
        'Two reference letters from academic peers',
      ],
      steps: [
        'Complete the online grant application form',
        'Upload all required supporting documents',
        'Submit application and receive reference number',
        'Await review notification within 15 working days',
      ],
    },
    {
      id: 'SRV-002',
      name: 'Digital Literacy Certification Program',
      category: 'Training',
      timeframe: '5 working days',
      description: 'Free public training program covering computer fundamentals, office software, internet safety, and foundational coding for students and jobseekers.',
      requirements: [
        'Resident of Hadiya Zone',
        'National ID / Kebele Identification Card',
        'Minimum age of 16 years',
      ],
      steps: [
        'Register online or at your local woreda tech center',
        'Attend scheduled orientation session',
        'Complete 4-week training modules',
        'Obtain certified digital literacy badge',
      ],
    },
    {
      id: 'SRV-003',
      name: 'Public ICT & Connectivity Help Desk',
      category: 'Public Service',
      timeframe: '24 hours',
      description: 'Technical assistance for citizens and public institutions encountering connectivity, digital portal, or hardware accessibility challenges.',
      requirements: [
        'Brief description of technical issue',
        'Location and contact telephone number',
      ],
      steps: [
        'Submit online ticket or contact department helpline',
        'Technician assigned within 4 hours',
        'Remote or on-site resolution provided',
      ],
    },
  ],

  enquiries: [],
};

class DataStore {
  constructor() {
    this.data = INITIAL_DATA;
    this.init();
  }

  init() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf-8');
        this.data = JSON.parse(raw);
      } else {
        this.save();
      }
    } catch (err) {
      console.warn('[DataStore] Notice: running with in-memory storage fallback:', err.message);
    }
  }

  save() {
    try {
      fs.writeFileSync(STORE_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[DataStore] Save error:', err.message);
    }
  }

  // Vacancies
  getVacancies(filters = {}) {
    let list = this.data.vacancies || [];
    const { q, department, status = 'OPEN' } = filters;

    if (status && status !== 'ALL') {
      list = list.filter((v) => v.status === status);
    }

    if (department && department !== 'All') {
      list = list.filter((v) => v.department === department);
    }

    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (v) =>
          v.title.toLowerCase().includes(term) ||
          v.description.toLowerCase().includes(term) ||
          v.department.toLowerCase().includes(term)
      );
    }

    return list;
  }

  getVacancyById(id) {
    return (this.data.vacancies || []).find((v) => v.id === id);
  }

  getVacancyDepartments() {
    const list = this.data.vacancies || [];
    const set = new Set(list.map((v) => v.department).filter(Boolean));
    return ['All', ...Array.from(set)];
  }

  // Applications
  addApplication(application) {
    if (!this.data.applications) this.data.applications = [];
    this.data.applications.unshift(application);
    this.addNotification({
      title: 'New Job Application Received',
      message: `${application.fullName || 'Candidate'} applied for ${application.jobTitle || 'a civil service role'}.`,
      type: 'recruitment',
      category: 'RECRUITMENT',
      audience: 'ADMIN',
      link: '/recruitment/applicants',
    });
    this.save();
    return application;
  }

  findApplication(refOrNationalId) {
    if (!refOrNationalId) return null;
    const clean = refOrNationalId.trim().toUpperCase();
    const rawClean = refOrNationalId.trim();

    return (this.data.applications || []).find(
      (a) =>
        (a.id && a.id.toUpperCase() === clean) ||
        (a.nationalId && a.nationalId.trim() === rawClean)
    );
  }

  getAllApplications() {
    return this.data.applications || [];
  }

  getApplications() {
    return this.data.applications || [];
  }

  getApplicationById(id) {
    return this.findApplication(id);
  }

  // Departments
  getDepartments() {
    return this.data.departments || [];
  }

  getDepartmentById(id) {
    return (this.data.departments || []).find((d) => String(d.id) === String(id));
  }

  // News
  getNews(filters = {}) {
    let list = this.data.news || [];
    const { q, category } = filters;

    if (category && category !== 'All') {
      list = list.filter((n) => n.category.toLowerCase() === category.toLowerCase());
    }

    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(term) ||
          n.excerpt.toLowerCase().includes(term)
      );
    }

    return list;
  }

  getNewsById(id) {
    return (this.data.news || []).find((n) => n.id === id);
  }

  // Documents
  getDocuments(filters = {}) {
    let list = this.data.documents || [];
    const { q, category } = filters;

    if (category && category !== 'All') {
      list = list.filter((d) => d.category.toLowerCase() === category.toLowerCase());
    }

    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(term) ||
          d.category.toLowerCase().includes(term)
      );
    }

    return list;
  }

  getDocumentById(id) {
    return (this.data.documents || []).find((d) => d.id === id);
  }

  incrementDocDownloads(id) {
    const doc = this.getDocumentById(id);
    if (doc) {
      doc.downloads = (doc.downloads || 0) + 1;
      this.save();
      return doc;
    }
    return null;
  }

  // Services
  getServices(filters = {}) {
    let list = this.data.services || [];
    const { q, category } = filters;

    if (category && category !== 'All') {
      list = list.filter((s) => s.category.toLowerCase() === category.toLowerCase());
    }

    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(term) ||
          s.description.toLowerCase().includes(term)
      );
    }

    return list;
  }

  getServiceById(id) {
    return (this.data.services || []).find((s) => s.id === id);
  }

  // Enquiries
  addEnquiry(enquiry) {
    if (!this.data.enquiries) this.data.enquiries = [];
    this.data.enquiries.unshift(enquiry);
    this.save();
    return enquiry;
  }

  getEnquiryByTicket(ticketId) {
    return (this.data.enquiries || []).find(
      (e) => e.ticketId && e.ticketId.toUpperCase() === ticketId.trim().toUpperCase()
    );
  }

  getEnquiries() {
    return this.data.enquiries || [];
  }

  updateEnquiryStatus(ticketId, status) {
    const enq = this.getEnquiryByTicket(ticketId);
    if (enq) {
      enq.status = status;
      this.save();
      return enq;
    }
    return null;
  }

  // --- ADMIN WORKFORCE: EMPLOYEES ---
  getEmployees(filters = {}) {
    let list = this.data.employees || [];
    const { q, department, status, grade } = filters;

    if (department && department !== 'All') {
      list = list.filter((e) => e.department?.toLowerCase() === department.toLowerCase());
    }
    if (status && status !== 'All') {
      list = list.filter((e) => e.status?.toLowerCase() === status.toLowerCase());
    }
    if (grade && grade !== 'All') {
      list = list.filter((e) => e.grade?.toLowerCase() === grade.toLowerCase());
    }
    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (e) =>
          e.name?.toLowerCase().includes(term) ||
          e.id?.toLowerCase().includes(term) ||
          e.email?.toLowerCase().includes(term) ||
          e.department?.toLowerCase().includes(term)
      );
    }
    return list;
  }

  getEmployeeById(id) {
    return (this.data.employees || []).find((e) => String(e.id).toLowerCase() === String(id).toLowerCase());
  }

  addEmployee(empData) {
    if (!this.data.employees) this.data.employees = [];
    const isHead =
      empData.role === 'DEPARTMENT_HEAD' || empData.portalRole === 'Head of Department';
    const initialPassword = empData.password || empData.temporaryPassword || '';
    const newEmp = {
      id: empData.id || `HD-EMP-${Math.floor(1000 + Math.random() * 9000)}`,
      name: empData.name,
      email: empData.email,
      department: empData.department,
      grade: empData.grade || 'Grade II',
      basicSalary: Number(empData.basicSalary) || 11200,
      status: empData.status || 'Active',
      hiredDate: empData.hiredDate || new Date().toISOString().split('T')[0],
      qualification: empData.qualification || 'Degree',
      role: isHead ? 'DEPARTMENT_HEAD' : (empData.role || 'EMPLOYEE'),
      portalRole: isHead ? 'Head of Department' : (empData.portalRole || 'Employee'),
      ...(initialPassword ? { password: initialPassword, mustChangePassword: Boolean(empData.temporaryPassword ?? empData.mustChangePassword) } : {}),
      createdAt: new Date().toISOString(),
    };
    if (isHead && empData.department && Array.isArray(this.data.departments)) {
      const dept = this.data.departments.find(
        (d) => d.name.toLowerCase() === String(empData.department).toLowerCase()
      );
      if (dept) dept.headId = newEmp.id;
    }
    this.data.employees.unshift(newEmp);
    this.save();
    return newEmp;
  }

  updateEmployee(id, empData) {
    const emp = this.getEmployeeById(id);
    if (!emp) return null;
    const nextData = { ...empData };
    if (nextData.temporaryPassword) {
      nextData.password = nextData.temporaryPassword;
      nextData.mustChangePassword = true;
      delete nextData.temporaryPassword;
    }
    if (nextData.portalRole) {
      nextData.role =
        nextData.portalRole === 'Head of Department' ? 'DEPARTMENT_HEAD' : 'EMPLOYEE';
    }
    Object.assign(emp, nextData, { updatedAt: new Date().toISOString() });
    if (emp.role === 'DEPARTMENT_HEAD' && emp.department && Array.isArray(this.data.departments)) {
      const dept = this.data.departments.find(
        (d) => d.name.toLowerCase() === String(emp.department).toLowerCase()
      );
      if (dept) dept.headId = emp.id;
    }
    this.save();
    return emp;
  }

  deleteEmployee(id) {
    const initialLen = (this.data.employees || []).length;
    this.data.employees = (this.data.employees || []).filter(
      (e) => String(e.id).toLowerCase() !== String(id).toLowerCase()
    );
    if (this.data.employees.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  importEmployees(empList = []) {
    if (!this.data.employees) this.data.employees = [];
    const added = [];
    for (const item of empList) {
      if (item && item.name) {
        const emp = {
          id: item.id || `HD-IT-${Math.floor(100 + Math.random() * 900)}`,
          name: item.name,
          email: item.email || '',
          department: item.department || 'Hadiya Science Information Technology',
          grade: item.grade || 'Grade II (Associate)',
          basicSalary: Number(item.basicSalary) || 11200,
          status: item.status || 'Active',
          hiredDate: item.hiredDate || new Date().toISOString().split('T')[0],
          qualification: item.qualification || '',
        };
        this.data.employees.push(emp);
        added.push(emp);
      }
    }
    this.save();
    return added;
  }

  // --- ADMIN WORKFORCE: JOB GRADES ---
  getJobGrades() {
    return this.data.grades || [];
  }

  addJobGrade(gradeData) {
    if (!this.data.grades) this.data.grades = [];
    const newGrade = {
      id: gradeData.id || Date.now(),
      name: gradeData.name,
      salary: Number(gradeData.salary) || 0,
    };
    this.data.grades.push(newGrade);
    this.save();
    return newGrade;
  }

  updateJobGrade(id, gradeData) {
    const gr = (this.data.grades || []).find((g) => String(g.id) === String(id));
    if (!gr) return null;
    Object.assign(gr, gradeData);
    this.save();
    return gr;
  }

  deleteJobGrade(id) {
    const initialLen = (this.data.grades || []).length;
    this.data.grades = (this.data.grades || []).filter((g) => String(g.id) !== String(id));
    if (this.data.grades.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // --- ADMIN WORKFORCE: DEPARTMENTS CRUD ---
  addDepartment(deptData) {
    if (!this.data.departments) this.data.departments = [];
    const newDept = {
      id: deptData.id || String(Date.now()),
      name: deptData.name,
      code: deptData.code || deptData.name.substring(0, 3).toUpperCase(),
      icon: deptData.icon || 'Building2',
      description: deptData.description || '',
      headId: deptData.headId || '',
      status: deptData.status || 'Active',
      functions: deptData.functions || [],
      programmes: deptData.programmes || [],
    };
    this.data.departments.push(newDept);
    this.save();
    return newDept;
  }

  updateDepartment(id, deptData) {
    const dept = this.getDepartmentById(id);
    if (!dept) return null;
    Object.assign(dept, deptData);
    this.save();
    return dept;
  }

  deleteDepartment(id) {
    const initialLen = (this.data.departments || []).length;
    this.data.departments = (this.data.departments || []).filter(
      (d) => String(d.id).toLowerCase() !== String(id).toLowerCase()
    );
    if (this.data.departments.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // --- ADMIN OPERATIONS: ATTENDANCE ---
  getAttendanceLogs(filters = {}) {
    let list = this.data.attendance || [];
    const { date, employeeId, department } = filters;
    if (date) list = list.filter((a) => a.date === date);
    if (employeeId) list = list.filter((a) => a.employeeId === employeeId);
    if (department) list = list.filter((a) => a.department === department);
    return list;
  }

  getAttendanceOverview(date) {
    const records = this.getAttendanceLogs({ date });
    const totalEmployees = (this.data.employees || []).length;
    const present = records.filter((r) => r.status === 'Present').length;
    const late = records.filter((r) => r.status === 'Late').length;
    const absent = records.filter((r) => r.status === 'Absent').length;
    const onLeave = records.filter((r) => r.status === 'On Leave').length;

    return {
      date: date || new Date().toISOString().split('T')[0],
      totalEmployees,
      present,
      late,
      absent,
      onLeave,
      attendanceRate: totalEmployees > 0 ? Math.round(((present + late) / totalEmployees) * 100) : 0,
      records,
    };
  }

  getLateArrivals(date) {
    const records = this.getAttendanceLogs({ date });
    return records.filter((r) => r.status === 'Late');
  }

  recordAttendance(logData) {
    if (!this.data.attendance) this.data.attendance = [];
    const existing = this.data.attendance.find(
      (a) => a.employeeId === logData.employeeId && a.date === logData.date
    );
    if (existing) {
      Object.assign(existing, logData);
      this.save();
      return existing;
    }
    this.data.attendance.unshift(logData);
    this.save();
    return logData;
  }

  getAttendanceSettings() {
    const nested = this.data.settings?.attendanceSettings;
    const direct = this.data.attendanceSettings;
    const general = this.data.settings;
    return {
      startTime: direct?.startTime || nested?.startTime || general?.standardCheckInTime || '08:00',
      endTime: direct?.endTime || nested?.endTime || general?.standardCheckOutTime || '17:00',
      gracePeriod: String(direct?.gracePeriod ?? nested?.gracePeriod ?? general?.lateGracePeriodMinutes ?? '15'),
      allowedIps: direct?.allowedIps ?? nested?.allowedIps ?? '',
    };
  }

  updateAttendanceSettings(settings) {
    this.data.attendanceSettings = Object.assign(this.getAttendanceSettings(), settings);
    this.save();
    return this.data.attendanceSettings;
  }

  // --- ADMIN OPERATIONS: LEAVE ---
  getLeaveRequests(status) {
    let list = this.data.leaveRequests || [];
    if (status && status !== 'ALL') {
      list = list.filter((l) => l.status?.toUpperCase() === status.toUpperCase());
    }
    return list;
  }

  getLeaveRequestById(id) {
    return (this.data.leaveRequests || []).find((l) => String(l.id) === String(id));
  }

  addLeaveRequest(reqData) {
    if (!this.data.leaveRequests) this.data.leaveRequests = [];
    const newReq = {
      id: reqData.id || `LV-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: reqData.employeeId,
      employeeName: reqData.employeeName,
      department: reqData.department,
      startDate: reqData.startDate,
      endDate: reqData.endDate,
      daysRequested: Number(reqData.daysRequested) || 1,
      reason: reqData.reason || 'Annual leave',
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
    };
    this.data.leaveRequests.unshift(newReq);
    this.addNotification({
      title: 'New Leave Request Awaiting Action',
      message: `${newReq.employeeName || 'An employee'} (${newReq.employeeId}) requested ${newReq.daysRequested} days leave.`,
      type: 'leave',
      category: 'LEAVE',
      audience: 'ADMIN',
      link: '/leave/requests',
    });
    this.save();
    return newReq;
  }

  updateLeaveStatus(id, status, decisionReason = '') {
    const req = this.getLeaveRequestById(id);
    if (!req) return null;
    req.status = status.toUpperCase();
    req.decisionReason = decisionReason;
    req.decisionDate = new Date().toISOString().split('T')[0];
    this.addNotification({
      title: `Leave Request ${req.status === 'APPROVED' ? 'Approved' : 'Updated'}`,
      message: `${req.employeeName || 'Employee'} leave request ${req.id} (${req.daysRequested} days) was ${req.status.toLowerCase()}.`,
      type: 'leave',
      category: 'LEAVE',
      audience: 'EMPLOYEE',
      link: '/leave',
    });
    this.save();
    return req;
  }

  getLeaveSettings() {
    return this.data.leaveSettings || {
      defaultEntitlement: '90',
      maxBalance: '90',
      dayCounting: 'calendar',
      noticeDays: '0',
      requireRejectionReason: true,
    };
  }

  updateLeaveSettings(settings) {
    this.data.leaveSettings = Object.assign(this.getLeaveSettings(), settings);
    this.save();
    return this.data.leaveSettings;
  }

  // --- ADMIN OPERATIONS: PAYROLL ---
  getPayrollRuns() {
    return this.data.payrollRuns || [];
  }

  getPayrollRunById(id) {
    return (this.data.payrollRuns || []).find((p) => p.id === id);
  }

  generatePayrollRun(month, preparedBy = 'Admin') {
    if (!this.data.payrollRuns) this.data.payrollRuns = [];
    const employees = this.getEmployees({ status: 'Active' });
    const policy = this.getPayrollPolicy();

    const calculateTax = (gross) => {
      for (const band of policy.taxBands) {
        if (band.upTo === null || gross <= band.upTo) {
          return Math.max(0, Math.round((gross * band.rate) / 100 - band.offset));
        }
      }
      return 0;
    };

    const rows = employees.map((emp) => {
      const gross = emp.basicSalary || 11200;
      const incomeTax = calculateTax(gross);
      const pension = Math.round((gross * policy.pensionRate) / 100);
      const employerPension = Math.round((gross * policy.employerPensionRate) / 100);
      const net = gross - incomeTax - pension;

      return {
        employeeId: emp.id,
        employeeName: emp.name,
        department: emp.department,
        gross,
        incomeTax,
        pension,
        employerPension,
        otherDeductions: 0,
        net,
      };
    });

    const totalGross = rows.reduce((acc, r) => acc + r.gross, 0);
    const totalNet = rows.reduce((acc, r) => acc + r.net, 0);

    const newRun = {
      id: `PR-${month}`,
      month,
      status: 'DRAFT',
      generatedAt: new Date().toISOString(),
      preparedBy,
      totalGross,
      totalNet,
      rows,
      policy,
    };

    // Remove existing run for this month if in DRAFT
    this.data.payrollRuns = this.data.payrollRuns.filter((p) => p.month !== month);
    this.data.payrollRuns.unshift(newRun);
    this.addNotification({
      title: `Monthly Payroll Generated (${month})`,
      message: `Payroll for ${month} has been generated for ${rows.length} employees.`,
      type: 'payroll',
      category: 'PAYROLL',
      audience: 'ALL',
      link: '/payroll',
    });
    this.save();
    return newRun;
  }

  forwardPayrollRun(id) {
    const run = this.getPayrollRunById(id);
    if (!run) return null;
    run.status = 'FORWARDED_TO_FINANCE';
    run.forwardedAt = new Date().toISOString();
    this.addNotification({
      title: `Payroll Forwarded to Finance (${run.month})`,
      message: `Payroll run ${run.month} has been forwarded to Finance for disbursement.`,
      type: 'payroll',
      category: 'PAYROLL',
      audience: 'ALL',
      link: '/payroll',
    });
    this.save();
    return run;
  }

  getPayrollPolicy() {
    return this.data.payrollPolicy || {
      incomeTaxStatus: 'active',
      pensionStatus: 'active',
      name: 'Ethiopian Civil Service Payroll Standard',
      pensionRate: 7,
      employerPensionRate: 11,
      taxBands: [
        { upTo: 600, rate: 0, offset: 0 },
        { upTo: 1650, rate: 10, offset: 60 },
        { upTo: 3200, rate: 15, offset: 142.5 },
        { upTo: 5250, rate: 20, offset: 302.5 },
        { upTo: 7800, rate: 25, offset: 565 },
        { upTo: 10900, rate: 30, offset: 955 },
        { upTo: null, rate: 35, offset: 1500 },
      ],
    };
  }

  updatePayrollPolicy(policy) {
    this.data.payrollPolicy = Object.assign(this.getPayrollPolicy(), policy);
    this.save();
    return this.data.payrollPolicy;
  }

  // --- ADMIN GROWTH: REWARDS & DISCIPLINE ---
  getRewards() {
    return this.data.rewards || [];
  }

  addReward(rewardData) {
    if (!this.data.rewards) this.data.rewards = [];
    const title = rewardData.awardTitle || rewardData.title || 'Institutional Award';
    const category = rewardData.category || 'Professional Achievement';
    const dateGranted = rewardData.dateGranted || rewardData.date || new Date().toISOString().split('T')[0];
    const citation = rewardData.citation || rewardData.description || '';
    const newReward = {
      id: rewardData.id || `RW-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: rewardData.employeeId,
      employeeName: rewardData.employeeName || 'Employee',
      department: rewardData.department || '',
      awardTitle: title,
      title,
      category,
      dateGranted,
      date: dateGranted,
      citation,
      description: citation,
    };
    this.data.rewards.unshift(newReward);
    this.addNotification({
      title: `Award & Recognition: ${title}`,
      message: `${newReward.employeeName} was recognized with "${title}" (${category}).`,
      type: 'reward',
      category: 'REWARDS',
      audience: 'ALL',
      link: '/rewards',
    });
    this.save();
    return newReward;
  }

  deleteReward(id) {
    const initialLen = (this.data.rewards || []).length;
    this.data.rewards = (this.data.rewards || []).filter((r) => r.id !== id);
    if (this.data.rewards.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  getDiscipline() {
    return this.data.discipline || [];
  }

  addDiscipline(disData) {
    if (!this.data.discipline) this.data.discipline = [];
    const offence = disData.offence || disData.violation || 'Compliance violation';
    const penaltyType = disData.penaltyType || disData.sanction || 'Warning';
    const actionDate = disData.actionDate || disData.date || new Date().toISOString().split('T')[0];
    const notes = disData.notes || disData.description || '';
    const newDis = {
      id: disData.id || `DIS-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: disData.employeeId,
      employeeName: disData.employeeName || 'Employee',
      department: disData.department || '',
      offence,
      violation: offence,
      penaltyType,
      sanction: penaltyType,
      actionDate,
      date: actionDate,
      notes,
      description: notes,
      status: disData.status || 'Active',
    };
    this.data.discipline.unshift(newDis);
    this.addNotification({
      title: `Disciplinary Notice: ${penaltyType}`,
      message: `${newDis.employeeName} (${newDis.employeeId || 'Staff'}) received a ${penaltyType}: ${offence}.`,
      type: 'discipline',
      category: 'DISCIPLINE',
      audience: 'ALL',
      link: '/notifications',
    });
    this.save();
    return newDis;
  }

  deleteDiscipline(id) {
    const initialLen = (this.data.discipline || []).length;
    this.data.discipline = (this.data.discipline || []).filter((d) => d.id !== id);
    if (this.data.discipline.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  getCareerRecords(employeeId) {
    let list = this.data.careerRecords || [];
    if (employeeId) list = list.filter((c) => c.employeeId === employeeId);
    return list;
  }

  addCareerRecord(careerData) {
    if (!this.data.careerRecords) this.data.careerRecords = [];
    const newRec = {
      id: careerData.id || `CAR-${Math.floor(100 + Math.random() * 900)}`,
      ...careerData,
      effectiveDate: careerData.effectiveDate || new Date().toISOString().split('T')[0],
    };
    this.data.careerRecords.unshift(newRec);
    this.addNotification({
      title: `Career Milestone: ${newRec.milestoneType || 'Promotion'}`,
      message: `${newRec.employeeName || 'Employee'} scheduled for ${newRec.newGrade || 'new grade'} effective ${newRec.effectiveDate}.`,
      type: 'career',
      category: 'CAREER',
      audience: 'ALL',
      link: '/milestones',
    });
    this.save();
    return newRec;
  }

  // --- ADMIN COMMUNICATIONS: REPORTS ---
  getReports() {
    return this.data.reports || [];
  }

  addReport(reportData) {
    if (!this.data.reports) this.data.reports = [];
    const now = new Date().toISOString();
    const newRep = {
      id: reportData.id || `REP-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: reportData.employeeId ? String(reportData.employeeId) : undefined,
      submittedBy: reportData.submittedBy || 'Employee',
      title: reportData.title,
      content: reportData.content || '',
      attachmentUrl: reportData.attachmentUrl || '',
      clientRequestId: reportData.clientRequestId || null,
      category: reportData.category || 'General',
      date: reportData.date || now.split('T')[0],
      createdAt: reportData.createdAt || now,
      generatedAt: now.split('T')[0],
      format: reportData.format || 'PDF / XLSX',
      summary: reportData.summary || reportData.content || '',
    };
    this.data.reports.unshift(newRep);
    this.addNotification({
      title: 'New Work Report Submitted',
      message: `${newRep.title} was submitted to HR management.`,
      type: 'system',
      category: 'REPORT',
      audience: 'ADMIN',
      link: '/reports',
    });
    this.save();
    return newRep;
  }

  // --- RECRUITMENT DECISION & VACANCY SYNC ---
  updateApplicationDecision(id, { stage, status, scheduledDate, notes }) {
    const app = this.findApplication(id);
    if (!app) return null;

    if (stage !== undefined) app.stage = Number(stage);
    if (status) app.status = status;
    if (scheduledDate !== undefined) app.scheduledDate = scheduledDate;
    if (notes !== undefined) app.notes = notes;
    app.updatedAt = new Date().toISOString();

    this.save();
    return app;
  }

  saveVacancy(jobData) {
    if (!this.data.vacancies) this.data.vacancies = [];
    const existingIndex = this.data.vacancies.findIndex((v) => v.id === jobData.id);

    if (existingIndex >= 0) {
      this.data.vacancies[existingIndex] = {
        ...this.data.vacancies[existingIndex],
        ...jobData,
        updatedAt: new Date().toISOString(),
      };
      this.save();
      return this.data.vacancies[existingIndex];
    } else {
      const newJob = {
        id: jobData.id || `JOB-${Math.floor(100 + Math.random() * 900)}`,
        title: jobData.title,
        department: jobData.department,
        departmentId: jobData.departmentId || 11,
        type: jobData.type || 'Full Time',
        level: jobData.level || 'Mid-level',
        positions: Number(jobData.positions) || 1,
        deadline: jobData.deadline || '2026-12-31',
        status: jobData.status || 'OPEN',
        description: jobData.description || '',
        requirements: jobData.requirements || [],
        postedAt: new Date().toISOString().split('T')[0],
      };
      this.data.vacancies.unshift(newJob);
      this.addNotification({
        title: `New Vacancy: ${newJob.title}`,
        message: `${newJob.title} (${newJob.department}) is now open for applications until ${newJob.deadline}.`,
        type: 'recruitment',
        category: 'RECRUITMENT',
        audience: 'ALL',
        link: '/careers',
      });
      this.save();
      return newJob;
    }
  }

  toggleVacancyStatus(id) {
    const vac = this.getVacancyById(id);
    if (!vac) return null;
    vac.status = vac.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    this.save();
    return vac;
  }

  deleteVacancy(id) {
    const initialLen = (this.data.vacancies || []).length;
    this.data.vacancies = (this.data.vacancies || []).filter((v) => v.id !== id);
    if (this.data.vacancies.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // --- ANNOUNCEMENT, DOCUMENT, SERVICE MUTATIONS (SHARED WITH CLIENT) ---
  saveAnnouncement(annData) {
    if (!this.data.news) this.data.news = [];
    const contentString = typeof annData.content === 'string'
      ? annData.content
      : (Array.isArray(annData.content) ? annData.content.join('\n\n') : (annData.excerpt || ''));
    const contentArray = Array.isArray(annData.content)
      ? annData.content
      : [contentString];

    const newAnn = {
      id: annData.id || `ANN-${Math.floor(100 + Math.random() * 900)}`,
      title: annData.title,
      category: annData.category || 'Announcement',
      targetAudience: annData.targetAudience || 'ALL',
      date: annData.date || new Date().toISOString().split('T')[0],
      author: annData.postedBy || annData.author || 'Besufekad Ermias',
      postedBy: annData.postedBy || annData.author || 'Besufekad Ermias',
      excerpt: contentString.slice(0, 160),
      content: contentArray,
      readTime: annData.readTime || '2 min read',
    };
    this.data.news.unshift(newAnn);
    this.addNotification({
      title: `Announcement: ${newAnn.title}`,
      message: newAnn.excerpt || 'New official announcement published by HR Management.',
      type: 'announcement',
      category: 'ANNOUNCEMENT',
      audience: newAnn.targetAudience === 'EMPLOYEES' ? 'EMPLOYEE' : 'ALL',
      link: '/news',
    });
    this.save();
    return newAnn;
  }

  deleteAnnouncement(id) {
    const initialLen = (this.data.news || []).length;
    this.data.news = (this.data.news || []).filter((n) => n.id !== id);
    if (this.data.news.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  saveDocument(docData) {
    if (!this.data.documents) this.data.documents = [];
    const newDoc = {
      id: docData.id || `DOC-${Math.floor(100 + Math.random() * 900)}`,
      name: docData.name || docData.title,
      title: docData.title || docData.name,
      category: docData.category || 'Guidelines',
      audience: docData.audience || 'Public & Staff',
      type: docData.type || docData.fileType || 'PDF',
      fileType: docData.fileType || docData.type || 'PDF',
      size: docData.size || docData.fileSize || '1.8 MB',
      fileSize: docData.fileSize || docData.size || '1.8 MB',
      fileName: docData.fileName || '',
      fileDataUrl: docData.fileDataUrl || '',
      date: docData.date || new Date().toISOString().split('T')[0],
      downloads: Number(docData.downloads) || 0,
      description: docData.description || 'Certified governance document.',
      downloadUrl: docData.downloadUrl || `/downloads/${docData.id}.pdf`,
    };
    this.data.documents.unshift(newDoc);
    this.save();
    return newDoc;
  }

  deleteDocument(id) {
    const initialLen = (this.data.documents || []).length;
    this.data.documents = (this.data.documents || []).filter((d) => d.id !== id);
    if (this.data.documents.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  saveService(srvData) {
    if (!this.data.services) this.data.services = [];
    const existingIndex = this.data.services.findIndex((s) => s.id === srvData.id);
    if (existingIndex >= 0) {
      this.data.services[existingIndex] = {
        ...this.data.services[existingIndex],
        ...srvData,
      };
      this.save();
      return this.data.services[existingIndex];
    } else {
      const newSrv = {
        id: srvData.id || `SRV-${Math.floor(100 + Math.random() * 900)}`,
        name: srvData.name || srvData.title,
        category: srvData.category || 'Public Service',
        timeframe: srvData.timeframe || '3-5 working days',
        description: srvData.description || '',
        requirements: srvData.requirements || ['Standard identification'],
        steps: srvData.steps || ['Visit the zonal service desk or apply online'],
      };
      this.data.services.unshift(newSrv);
      this.save();
      return newSrv;
    }
  }

  deleteService(id) {
    const initialLen = (this.data.services || []).length;
    this.data.services = (this.data.services || []).filter((s) => s.id !== id);
    if (this.data.services.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // --- ADMIN AUTH & DASHBOARD SUMMARY ---
  findAdminUser(email, password) {
    if (!email || !password) return null;
    const users = this.data.adminUsers || [];
    return users.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.password === password
    );
  }

  getAdminDashboardSummary() {
    const totalEmployees = (this.data.employees || []).length;
    const activeDepartments = (this.data.departments || []).length;
    const openPositions = (this.data.vacancies || []).filter((v) => v.status === 'OPEN').length;
    const totalApplications = (this.data.applications || []).length;
    const pendingLeaves = (this.data.leaveRequests || []).filter((l) => l.status === 'PENDING').length;
    const latestPayroll = (this.data.payrollRuns || [])[0];
    const attendanceToday = this.getAttendanceOverview();

    return {
      totalEmployees,
      activeDepartments,
      openPositions,
      totalApplications,
      pendingLeaves,
      monthlyPayroll: latestPayroll ? latestPayroll.totalGross : 94900,
      presentToday: attendanceToday.present,
      attendanceRate: attendanceToday.attendanceRate,
      recentApplications: (this.data.applications || []).slice(0, 5),
      recentAnnouncements: (this.data.news || []).slice(0, 3),
      departmentSummary: (this.data.departments || []).map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        employeeCount: (this.data.employees || []).filter((e) => e.department === d.name).length,
      })),
    };
  }

  // Summary Overview
  getOverview() {
    const openVacancies = (this.data.vacancies || []).filter((v) => v.status === 'OPEN').length;
    const deptsCount = (this.data.departments || []).length;
    const servicesCount = (this.data.services || []).length;
    const docsCount = (this.data.documents || []).length;
    const latestNews = (this.data.news || [])[0] || null;

    return {
      openVacancies,
      departments: deptsCount,
      services: servicesCount,
      documents: docsCount,
      coverageArea: '24 Woredas',
      latestUpdate: latestNews ? latestNews.title : 'All public services operational',
    };
  }

  // --- NOTIFICATIONS ---
  getNotifications() {
    if (!this.data.notifications) {
      this.data.notifications = [
        {
          id: 'NOTIF-001',
          title: 'Leave Request Pending Review',
          message: 'Dr. Taye Belay submitted an Annual Leave request for 10 days.',
          type: 'info',
          createdAt: new Date().toISOString(),
          read: false,
          link: '#/leave',
        },
        {
          id: 'NOTIF-002',
          title: 'Monthly Payroll Cycle Active',
          message: 'Q4 Payroll generation cycle is available for review.',
          type: 'reminder',
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
          read: false,
          link: '#/payroll',
        },
        {
          id: 'NOTIF-003',
          title: 'New Candidate Application',
          message: 'Application received for Senior Full Stack Software Engineer (JOB-001).',
          type: 'success',
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
          read: true,
          link: '#/recruitment/applications',
        },
      ];
      this.save();
    }
    return this.data.notifications;
  }

  addNotification(notifData) {
    const list = this.getNotifications();
    const now = new Date().toISOString();
    const newNotif = {
      id: notifData.id || `NOTIF-${String(Date.now()).slice(-4)}`,
      title: notifData.title || 'System Notification',
      message: notifData.message || '',
      type: notifData.type || 'info',
      category: notifData.category || 'SYSTEM',
      audience: notifData.audience || 'ALL',
      ...(notifData.targetEmployeeId ? { targetEmployeeId: String(notifData.targetEmployeeId) } : {}),
      ...(notifData.department ? { department: notifData.department } : {}),
      ...(notifData.ticketId ? { ticketId: notifData.ticketId } : {}),
      timestamp: now,
      createdAt: now,
      read: false,
      link: notifData.link || '',
    };
    list.unshift(newNotif);
    this.data.notifications = list;
    this.save();
    return newNotif;
  }

  markNotificationRead(id) {
    const list = this.getNotifications();
    const notif = list.find((n) => n.id === id);
    if (notif) {
      notif.read = true;
      this.save();
      return notif;
    }
    return null;
  }

  markAllNotificationsRead() {
    const list = this.getNotifications();
    list.forEach((n) => { n.read = true; });
    this.save();
    return list;
  }

  deleteNotification(id) {
    const list = this.getNotifications();
    const index = list.findIndex((n) => n.id === id);
    if (index !== -1) {
      const deleted = list.splice(index, 1);
      this.save();
      return deleted[0];
    }
    return null;
  }

  // --- GENERAL SETTINGS ---
  getSettings() {
    return this.data.settings || {
      organizationName: 'Hadiya Zone Science & Technology Department',
      shortName: 'Hadiya S&T',
      regionalState: 'Central Ethiopia Regional State',
      zonalCapital: 'Hossana',
      email: 'contact@hadiyast.gov.et',
      helpline: '+251 46 555 1234',
      workingHours: 'Monday - Friday (8:30 AM - 5:30 PM)',
      fiscalCalendar: 'Ethiopian Calendar (EC)',
      currency: 'ETB (Ethiopian Birr)',
      notificationsEnabled: true,
      emailAlerts: true,
      attendanceIpVerification: true,
      portalVersion: '2.0.0',
    };
  }

  updateSettings(settings) {
    this.data.settings = Object.assign(this.getSettings(), settings);
    this.save();
    return this.data.settings;
  }

  // --- EMPLOYEE PORTAL DATA METHODS ---
  findEmployeeUser(identifier, password) {
    if (!identifier) return null;
    const cleanId = String(identifier).trim().toLowerCase();
    const emp = (this.data.employees || []).find((e) =>
      String(e.id).toLowerCase() === cleanId ||
      String(e.email || '').toLowerCase() === cleanId ||
      String(e.name || '').toLowerCase() === cleanId
    );
    if (!emp) return null;
    const isPasswordValid =
      password === 'HRMS-demo-2026' ||
      (emp.password && emp.password === password);
    if (!isPasswordValid) return null;
    return this.mapToEmployeeUser(emp);
  }

  mapToEmployeeUser(emp) {
    const isHead =
      emp.role === 'DEPARTMENT_HEAD' ||
      emp.portalRole === 'Head of Department' ||
      (this.data.departments || []).some((d) => String(d.headId) === String(emp.id));
    return {
      id: String(emp.id),
      fullName: emp.name || 'Tedwodros Kifle',
      login: emp.email || emp.login || String(emp.id),
      role: isHead ? 'DEPARTMENT_HEAD' : (emp.role || 'EMPLOYEE'),
      department: emp.department || 'Cybersecurity & Quality Assurance',
      employeeId: String(emp.id),
      serialNumber: String(emp.id),
      mustChangePassword: Boolean(emp.mustChangePassword),
      passwordChangedAt: emp.passwordChangedAt || '2026-01-15T08:00:00.000Z',
      grade: emp.grade || 'Grade II (Associate)',
      baseSalary: emp.basicSalary ? Number(emp.basicSalary) : 11200,
      employmentStatus: emp.status || 'Active',
      employmentType: emp.employmentType || 'Permanent / Full-Time',
    };
  }

  updateEmployeePassword(employeeId, newPassword) {
    const emp = (this.data.employees || []).find((e) => String(e.id) === String(employeeId));
    if (emp) {
      emp.password = newPassword;
      emp.mustChangePassword = false;
      emp.passwordChangedAt = new Date().toISOString();
      this.save();
      return this.mapToEmployeeUser(emp);
    }
    return null;
  }

  getEmployeeProfile(employeeId = 'T2323') {
    const emp = (this.data.employees || []).find((e) => String(e.id) === String(employeeId)) || {
      id: 'T2323',
      name: 'Tedwodros Kifle',
      email: 'tiblet',
      qualification: 'BSc in Computer Science',
      department: 'Cybersecurity & Quality Assurance',
      grade: 'Grade II (Associate)',
      basicSalary: 11200,
      status: 'Active',
      hiredDate: '2026-10-24',
    };

    return {
      user: this.mapToEmployeeUser(emp),
      profile: {
        qualification: emp.qualification || 'BSc in Computer Science',
        gender: emp.gender || 'Male',
        birthDate: emp.birthDate || '1992-05-14',
        hiredDate: emp.hiredDate || '2026-10-24',
        photoUrl: emp.photoUrl || null,
      },
    };
  }

  getEmployeeDashboard(employeeId = 'T2323') {
    const emp = (this.data.employees || []).find((e) => String(e.id) === String(employeeId)) || {
      id: 'T2323',
      name: 'Tedwodros Kifle',
      email: 'tiblet',
      department: 'Cybersecurity & Quality Assurance',
      grade: 'Grade II (Associate)',
      basicSalary: 11200,
      status: 'Active',
    };
    const user = this.mapToEmployeeUser(emp);
    const attendance = this.getEmployeeAttendance(employeeId);
    const leaveData = this.getEmployeeLeave(employeeId);
    const announcements = (this.data.news || []).slice(0, 10).map((n) => ({
      id: String(n.id),
      title: n.title,
      content: Array.isArray(n.content) ? n.content.join('\n\n') : (n.content || n.excerpt || ''),
      createdAt: n.date ? `${n.date}T08:00:00.000Z` : new Date().toISOString(),
    }));

    return {
      user,
      attendance,
      leaveBalance: leaveData.balance ? leaveData.balance.remaining : 24,
      announcements,
    };
  }

  getEmployeeAttendance(employeeId = 'T2323') {
    const today = new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();
    const existing = (this.data.attendance || []).find(
      (a) => String(a.employeeId) === String(employeeId) && a.date === today
    );

    const settings = this.getAttendanceSettings();
    const schedule = {
      startTime: settings.startTime || '08:00',
      endTime: settings.endTime || '17:00',
      gracePeriod: String(settings.gracePeriod ?? '15'),
    };

    let record = null;
    let canCheckIn = true;
    let canCheckOut = false;

    if (existing) {
      record = {
        id: String(existing.id || `ATT-${today}-${employeeId}`),
        date: today,
        checkIn: existing.checkIn || null,
        checkOut: existing.checkOut || null,
        checkInIp: existing.checkInIp || '127.0.0.1',
        checkOutIp: existing.checkOutIp || null,
        checkInVerification: existing.checkInVerification || (existing.checkIn ? 'VERIFIED' : null),
        checkOutVerification: existing.checkOutVerification || (existing.checkOut ? 'VERIFIED' : null),
        status: existing.status || (existing.checkIn ? 'PRESENT' : 'ABSENT'),
      };
      if (record.checkIn && !record.checkOut) {
        canCheckIn = false;
        canCheckOut = true;
      } else if (record.checkIn && record.checkOut) {
        canCheckIn = false;
        canCheckOut = false;
      }
    }

    return {
      date: today,
      serverTime: nowIso,
      timeZone: 'Africa/Addis_Ababa',
      schedule,
      ipAddress: '127.0.0.1',
      ipAuthorized: true,
      configured: true,
      record,
      checkoutAt: `${today}T${schedule.endTime}:00.000Z`,
      code: null,
      message: record?.checkOut
        ? 'Workday completed. Check-out recorded.'
        : record?.checkIn
          ? 'Checked in. Active duty on portal.'
          : 'Awaiting shift check-in.',
      canCheckIn,
      canCheckOut,
    };
  }

  recordEmployeeAttendanceAction(employeeId = 'T2323', action = 'check-in', ip = '127.0.0.1') {
    const today = new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();
    if (!this.data.attendance) this.data.attendance = [];

    let entry = this.data.attendance.find(
      (a) => String(a.employeeId) === String(employeeId) && a.date === today
    );

    if (action === 'check-in') {
      if (!entry) {
        entry = {
          id: `ATT-${today}-${employeeId}`,
          employeeId: String(employeeId),
          date: today,
          checkIn: nowIso,
          checkOut: null,
          checkInIp: ip,
          checkOutIp: null,
          checkInVerification: 'VERIFIED',
          checkOutVerification: null,
          status: 'PRESENT',
        };
        this.data.attendance.unshift(entry);
      } else {
        entry.checkIn = entry.checkIn || nowIso;
        entry.checkInIp = ip;
        entry.checkInVerification = 'VERIFIED';
        entry.status = 'PRESENT';
      }
    } else if (action === 'check-out') {
      if (!entry) {
        entry = {
          id: `ATT-${today}-${employeeId}`,
          employeeId: String(employeeId),
          date: today,
          checkIn: new Date(Date.now() - 3600000 * 8).toISOString(),
          checkOut: nowIso,
          checkInIp: ip,
          checkOutIp: ip,
          checkInVerification: 'VERIFIED',
          checkOutVerification: 'VERIFIED',
          status: 'PRESENT',
        };
        this.data.attendance.unshift(entry);
      } else {
        entry.checkOut = nowIso;
        entry.checkOutIp = ip;
        entry.checkOutVerification = 'VERIFIED';
      }
    }
    this.save();
    return this.getEmployeeAttendance(employeeId);
  }

  getEmployeeAttendanceHistory(employeeId = 'T2323', limit = 30) {
    const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
    const toIso = (val, dateStr, fallbackTime) => {
      if (!val) return null;
      if (isoRegex.test(String(val))) return String(val);
      const parsed = Date.parse(`${dateStr}T${fallbackTime}Z`);
      return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
    };
    const normVerif = (val, hasTime) => {
      if (!hasTime) return null;
      const up = String(val || '').toUpperCase();
      return ['VERIFIED', 'UNVERIFIED', 'UNAVAILABLE'].includes(up) ? up : 'VERIFIED';
    };
    const normStatus = (val, hasCheckIn) => {
      const up = String(val || '').toUpperCase().replace(/\s+/g, '_');
      if (['PRESENT', 'LATE', 'ABSENT', 'ON_LEAVE'].includes(up)) return up;
      return hasCheckIn ? 'PRESENT' : 'ABSENT';
    };

    const list = (this.data.attendance || []).filter(
      (a) => String(a.employeeId) === String(employeeId)
    );
    const records = list.slice(0, limit).map((a) => {
      const checkIn = toIso(a.checkIn, a.date, '08:15:00');
      const checkOut = toIso(a.checkOut, a.date, '17:05:00');
      return {
        id: String(a.id || `ATT-${a.date}-${employeeId}`),
        date: a.date,
        checkIn,
        checkOut,
        checkInIp: a.checkInIp || null,
        checkOutIp: a.checkOutIp || null,
        checkInVerification: normVerif(a.checkInVerification, Boolean(checkIn)),
        checkOutVerification: normVerif(a.checkOutVerification, Boolean(checkOut)),
        status: normStatus(a.status, Boolean(checkIn)),
      };
    });

    return {
      employeeId: String(employeeId),
      timeZone: 'Africa/Addis_Ababa',
      records,
    };
  }

  getDepartmentContext(employeeId = '2121') {
    const head = (this.data.employees || []).find((e) => String(e.id) === String(employeeId));
    const deptByHead = (this.data.departments || []).find((d) => String(d.headId) === String(employeeId));
    const deptName = deptByHead?.name || head?.department || 'Cybersecurity & Quality Assurance';
    const deptObj =
      deptByHead ||
      (this.data.departments || []).find((d) => d.name === deptName) || {
        id: head?.departmentId || 1,
        name: deptName,
      };

    const team = (this.data.employees || [])
      .filter((e) => e.department === deptObj.name || String(e.departmentId) === String(deptObj.id))
      .map((e) => {
        const mapped = this.mapToEmployeeUser(e);
        return {
          id: mapped.id,
          fullName: mapped.fullName,
          serialNumber: mapped.serialNumber,
          email: e.email || '',
          role: mapped.role,
          employmentStatus: mapped.employmentStatus,
          grade: mapped.grade,
        };
      });

    const teamIds = new Set(team.map((m) => String(m.id)));
    const records = (this.data.attendance || [])
      .filter((a) => teamIds.has(String(a.employeeId)))
      .slice(0, 100)
      .map((a) => ({
        id: String(a.id || `ATT-${a.date}-${a.employeeId}`),
        employeeId: String(a.employeeId),
        date: String(a.date || '').slice(0, 10),
        checkIn: a.checkIn || null,
        checkOut: a.checkOut || null,
        checkInVerification: a.checkInVerification || (a.checkIn ? 'VERIFIED' : null),
        checkOutVerification: a.checkOutVerification || (a.checkOut ? 'VERIFIED' : null),
        status: String(a.status || (a.checkIn ? 'PRESENT' : 'ABSENT')).toUpperCase().replace(/\s+/g, '_'),
      }));

    return {
      department: { id: String(deptObj.id), name: deptObj.name },
      timeZone: 'Africa/Addis_Ababa',
      employees: team,
      records,
    };
  }

  getDepartmentEmployeeOptions(employeeId = '2121') {
    const ctx = this.getDepartmentContext(employeeId);
    const grades = (this.data.grades || []).map((g) => ({
      id: String(g.id),
      name: g.name,
      salary: Number(g.salary || 0),
    }));
    return {
      department: ctx.department,
      canCreateEmployee: grades.length > 0,
      grades,
    };
  }

  createDepartmentEmployee(headEmployeeId, payload) {
    const ctx = this.getDepartmentContext(headEmployeeId);
    const grades = this.data.grades || [];
    const selectedGrade = grades.find((g) => String(g.id) === String(payload.gradeId) || g.name === payload.grade);
    const created = this.addEmployee({
      id: payload.serialNumber || payload.id,
      name: payload.fullName,
      email: payload.email,
      phone: payload.phone || '',
      gender: payload.gender || 'Male',
      qualification: payload.qualification || '',
      department: ctx.department.name,
      departmentId: ctx.department.id,
      grade: selectedGrade?.name || payload.grade || 'Grade II (Associate)',
      basicSalary: selectedGrade ? Number(selectedGrade.salary) : 11200,
      employmentType: payload.employmentType || 'Permanent',
      portalRole: 'Employee',
      status: 'Active',
      password: payload.temporaryPassword || 'HRMS-emp-2026',
      mustChangePassword: true,
    });
    return this.mapToEmployeeUser(created);
  }

  getEmployeeLeave(employeeId = 'T2323') {
    const today = new Date().toISOString().slice(0, 10);
    const dayMs = 86400000;
    const instant = new Date(`${today}T00:00:00Z`);
    const ethiopicCalendar = new Intl.DateTimeFormat('en-u-ca-ethiopic-nu-latn', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
    const parts = ethiopicCalendar.formatToParts(instant);
    const number = (name) => Number(parts.find((part) => part.type === name).value);
    const year = number('year');
    const start = instant.getTime() - ((number('month') - 1) * 30 + number('day') - 1) * dayMs;
    const next = start + (year % 4 === 3 ? 366 : 365) * dayMs;
    const period = {
      year,
      start: new Date(start).toISOString().slice(0, 10),
      end: new Date(next - dayMs).toISOString().slice(0, 10),
      nextStart: new Date(next).toISOString().slice(0, 10),
    };

    const calcDays = (s, e) => {
      const ms = Date.parse(`${e}T00:00:00Z`) - Date.parse(`${s}T00:00:00Z`);
      if (Number.isNaN(ms) || ms < 0) return 1;
      return Math.round(ms / dayMs) + 1;
    };

    const requests = (this.data.leaveRequests || [])
      .filter((l) => String(l.employeeId) === String(employeeId))
      .map((l) => ({
        id: String(l.id),
        employeeId: String(employeeId),
        startDate: l.startDate,
        endDate: l.endDate,
        daysRequested: calcDays(l.startDate, l.endDate),
        dayCounting: 'calendar',
        reason: l.reason || 'Annual leave',
        status: l.status?.toUpperCase() || 'PENDING',
        createdAt: l.requestedAt || new Date().toISOString(),
        decidedAt: l.decisionDate ? `${l.decisionDate}T10:00:00.000Z` : null,
        decisionNote: l.decisionReason || '',
        clientRequestId: null,
      }));

    const used = requests
      .filter((r) => r.status === 'APPROVED' && r.startDate >= period.start && r.startDate <= period.end)
      .reduce((sum, r) => sum + r.daysRequested, 0);

    const accrued = Math.max(90, used);

    return {
      employeeId: String(employeeId),
      today,
      timeZone: 'Africa/Addis_Ababa',
      period,
      settings: {
        defaultEntitlement: String(accrued),
        maxBalance: '90',
        noticeDays: '0',
        dayCounting: 'calendar',
        requireRejectionReason: true,
      },
      balance: {
        employeeId: String(employeeId),
        yearStart: period.start,
        accrued,
        used,
        remaining: accrued - used,
      },
      requests,
      canRequest: true,
      message: null,
    };
  }

  submitEmployeeLeaveRequest(employeeId = 'T2323', leaveData) {
    const emp = (this.data.employees || []).find((e) => String(e.id) === String(employeeId));
    this.addLeaveRequest({
      employeeId: String(employeeId),
      employeeName: emp ? emp.name : 'Tedwodros Kifle',
      department: emp ? emp.department : 'Cybersecurity & Quality Assurance',
      startDate: leaveData.startDate,
      endDate: leaveData.endDate,
      daysRequested: leaveData.daysRequested,
      reason: leaveData.reason,
    });
    return this.getEmployeeLeave(employeeId);
  }

  getEmployeePayroll(employeeId = 'T2323') {
    const emp = (this.data.employees || []).find((e) => String(e.id) === String(employeeId)) || {
      id: 'T2323',
      name: 'Tedwodros Kifle',
      department: 'Cybersecurity & Quality Assurance',
      basicSalary: 11200,
    };

    const runs = (this.data.payrollRuns && this.data.payrollRuns.length > 0)
      ? this.data.payrollRuns
      : [
          { id: 'PR-2026-10', month: '2026-10', status: 'PAID', generatedAt: '2026-10-01T08:00:00.000Z' },
          { id: 'PR-2026-09', month: '2026-09', status: 'PAID', generatedAt: '2026-09-01T08:00:00.000Z' },
        ];

    const seenMonths = new Set();
    const uniqueRuns = runs.filter((run) => {
      const m = run.month || '2026-10';
      if (seenMonths.has(m)) return false;
      seenMonths.add(m);
      return true;
    });

    const records = uniqueRuns.map((run) => {
      const gross = emp.basicSalary ? Number(emp.basicSalary) : 11200;
      const pension = Math.round(gross * 0.07);
      const employerPension = Math.round(gross * 0.11);
      const incomeTax = Math.round(gross * 0.15);
      const otherDeductions = 0;
      const net = gross - incomeTax - pension - otherDeductions;

      const rawStatus = String(run.status || 'GENERATED').toUpperCase();
      const normalizedStatus =
        rawStatus === 'FORWARDED' || rawStatus === 'FORWARDED_TO_FINANCE'
          ? 'FORWARDED_TO_FINANCE'
          : rawStatus === 'PAID'
            ? 'PAID'
            : 'GENERATED';

      return {
        id: `PAY-${run.id || run.month}-${employeeId}`,
        month: run.month || '2026-10',
        status: normalizedStatus,
        employee: {
          id: String(emp.id),
          serialNumber: String(emp.id),
          fullName: emp.name,
          department: emp.department,
        },
        gross,
        incomeTax,
        pension,
        employerPension,
        otherDeductions,
        net,
        incomeTaxLabel: 'Standard Progressive Employment Tax (15%)',
        pensionLabel: 'Public Servants Social Security Agency (7%)',
        deductionItems: [],
        generatedAt: run.generatedAt || `${run.month}-01T08:00:00.000Z`,
        forwardedAt: run.forwardedAt || null,
        canDownload: true,
      };
    });

    return {
      employeeId: String(employeeId),
      records,
    };
  }

  getEmployeePayslip(employeeId = 'T2323', runId) {
    const payroll = this.getEmployeePayroll(employeeId);
    const record = payroll.records.find((r) => r.id === runId || r.month === runId) || payroll.records[0];
    if (!record) return null;
    return {
      employeeId: String(employeeId),
      record,
    };
  }

  getEmployeeCareer(employeeId = 'T2323') {
    const list = (this.data.careerRecords || []).filter(
      (c) => String(c.employeeId) === String(employeeId)
    );
    const records = list.length > 0 ? list : [
      {
        id: 'CAR-001',
        employeeId: String(employeeId),
        milestoneType: 'PROMOTION',
        effectiveDate: '2026-01-01',
        status: 'APPLIED',
        previousGradeName: 'Grade I (Junior)',
        newGradeName: 'Grade II (Associate)',
        previousSalary: 8500,
        newSalary: 11200,
        description: 'Merit promotion for excellence in cybersecurity audits.',
        reviewReason: '',
      },
      {
        id: 'CAR-002',
        employeeId: String(employeeId),
        milestoneType: 'STEP_INCREMENT',
        effectiveDate: '2025-06-01',
        status: 'APPLIED',
        previousGradeName: 'Grade I (Entry)',
        newGradeName: 'Grade I (Junior)',
        previousSalary: 7800,
        newSalary: 8500,
        description: 'Annual milestone performance review passed with distinction.',
        reviewReason: '',
      },
    ];

    return {
      employeeId: String(employeeId),
      today: new Date().toISOString().slice(0, 10),
      timeZone: 'Africa/Addis_Ababa',
      records,
    };
  }

  getEmployeeRewards(employeeId = 'T2323') {
    const list = (this.data.rewards || []).filter(
      (r) => String(r.employeeId) === String(employeeId)
    );
    const records = list.length > 0 ? list.map((r) => ({
      id: String(r.id),
      employeeId: String(employeeId),
      title: r.title,
      category: ['EXCELLENCE', 'INNOVATION', 'LONG_SERVICE', 'PUNCTUALITY'].includes(r.category)
        ? r.category
        : 'EXCELLENCE',
      awardDate: r.awardDate || (r.date ? r.date.slice(0, 10) : '2026-09-15'),
      description: r.description || '',
    })) : [
      {
        id: 'REW-001',
        employeeId: String(employeeId),
        title: 'Outstanding Technical Dedication Award',
        category: 'EXCELLENCE',
        awardDate: '2026-09-15',
        description: 'Awarded for extraordinary dedication to securing department networks.',
      },
      {
        id: 'REW-002',
        employeeId: String(employeeId),
        title: 'Flawless Punctuality Honor',
        category: 'PUNCTUALITY',
        awardDate: '2026-05-20',
        description: 'Recognized for 100% on-time attendance during Q1 and Q2.',
      },
    ];

    return {
      employeeId: String(employeeId),
      records,
    };
  }

  getEmployeeReports(employeeId = 'T2323') {
    const list = (this.data.reports || []).filter(
      (r) => String(r.employeeId) === String(employeeId)
    );
    const records = list.map((r) => ({
      id: String(r.id),
      employeeId: String(employeeId),
      submittedByUserId: String(employeeId),
      submittedBy: r.submittedBy || 'Tedwodros Kifle',
      submittedRole: 'EMPLOYEE',
      category: 'EMPLOYEE_SUBMISSION',
      date: r.date || new Date().toISOString().slice(0, 10),
      createdAt: r.createdAt || new Date().toISOString(),
      title: r.title,
      content: r.content,
      attachmentUrl: r.attachmentUrl || '',
      clientRequestId: r.clientRequestId || null,
    }));

    return {
      employeeId: String(employeeId),
      userId: String(employeeId),
      canSubmit: true,
      message: '',
      records,
    };
  }

  submitEmployeeReport(employeeId = 'T2323', reportData) {
    const emp = (this.data.employees || []).find((e) => String(e.id) === String(employeeId));
    const created = this.addReport({
      employeeId: String(employeeId),
      submittedBy: emp ? emp.name : 'Tedwodros Kifle',
      title: reportData.title,
      content: reportData.content,
      attachmentUrl: reportData.attachmentUrl || '',
      clientRequestId: reportData.clientRequestId || null,
      date: new Date().toISOString().slice(0, 10),
    });
    return {
      ...this.getEmployeeReports(employeeId),
      submittedReportId: created.id,
    };
  }
}

export const dataStore = new DataStore();

