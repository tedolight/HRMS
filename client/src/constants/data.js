export const DEPARTMENTS = [
  {
    id: 5,
    name: 'Cybersecurity & Quality Assurance',
    code: 'CQA',
    icon: 'ShieldCheck',
    description:
      'Protecting regional public information systems, network defense, compliance audits, and data governance standards across Hadiya Zone.',
    functions: [
      'Vulnerability assessments & continuous threat monitoring',
      'Civil service digital security compliance auditing',
      'Incident containment & computer emergency response',
      'Public data privacy & cybersecurity awareness training',
    ],
    programmes: [
      'Zonal Critical Infrastructure Defense Initiative',
      'Secure E-Government Application Standard',
      'Cybersecurity Talent Apprenticeship',
    ],
  },
  {
    id: 4,
    name: 'Database & Cloud Administration',
    code: 'DCA',
    icon: 'Database',
    description:
      'Managing enterprise data centers, cloud hosting platforms, high-availability public service registries, and automated disaster recovery.',
    functions: [
      'Relational and cloud database maintenance',
      'Disaster recovery planning & automated off-site backups',
      'Data warehousing & analytics pipelines for zonal planning',
      'Citizen registry high-availability hosting infrastructure',
    ],
    programmes: [
      'Regional Hybrid Cloud Migration Pilot',
      'Citizen Unified Data Exchange Platform',
      'Government Database Optimization Protocol',
    ],
  },
  {
    id: 1,
    name: 'Hadiya Science Information Technology',
    code: 'HSIT',
    icon: 'Building2',
    description:
      'The executive IT backbone driving technological governance, institutional modernisation, research support, and woreda-level technical desks.',
    functions: [
      'Executive IT governance & strategic technology planning',
      'Institutional hardware & software licensing management',
      'Zonal and woreda connectivity infrastructure coordination',
      'Inter-department digital cooperation and technical advisory',
    ],
    programmes: [
      'Digital Hadiya Zonal Modernisation Roadmap',
      'Woreda Technology Enablement Centers',
      'Annual Science & Innovation Forum',
    ],
  },
  {
    id: 3,
    name: 'Network & Infrastructure',
    code: 'NET',
    icon: 'Wifi',
    description:
      'Designing, operating, and expanding fiber-optic networks, wireless connectivity, and data communications across all zonal public institutions.',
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
    id: 11,
    name: 'Software Engineering',
    code: 'SWE',
    icon: 'Code2',
    description:
      'Developing high-impact digital public services, citizen-facing portals, administrative automation systems, and API integrations.',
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
];

export const SERVICES = [
  {
    id: 'SRV-001',
    name: 'Research & Innovation Grant Application',
    category: 'Research',
    timeframe: '15 working days',
    description:
      'Apply for government-funded scientific research grants to support innovative technological solutions, agricultural automation, and environmental studies.',
    requirements: [
      'Institutional affiliation or registered innovator certificate in Hadiya Zone',
      'Detailed research proposal with objective milestones and budget breakdown',
      'Curriculum vitae of principal investigator and team members',
      'Letter of endorsement from local academic or research institute',
    ],
    steps: [
      'Review research priorities and eligibility guidelines',
      'Complete the online grant application with project synopsis',
      'Upload supporting documents and budget schedule',
      'Receive official tracking code and technical committee evaluation notice',
      'Grant award disbursement upon defense and agreement signing',
    ],
  },
  {
    id: 'SRV-002',
    name: 'Citizen Digital Literacy & ICT Training',
    category: 'Training',
    timeframe: '5 working days',
    description:
      'Free accredited public training covering computer fundamentals, digital communication, office productivity, and introductory programming for youth and civil servants.',
    requirements: [
      'Resident of Hadiya Zone',
      'Valid National ID (Fayda) or Kebele identification card',
      'Minimum age of 16 years',
    ],
    steps: [
      'Select your preferred woreda training center and schedule',
      'Submit the digital registration form online or at the helpdesk',
      'Receive admission confirmation and cohort timetable via SMS/Email',
      'Attend 4-week structured practical coursework',
      'Obtain authenticated certificate issued by Hadiya Zone S&T Department',
    ],
  },
  {
    id: 'SRV-003',
    name: 'Woreda Connectivity & Institutional ICT Helpdesk',
    category: 'Public Service',
    timeframe: '24-48 hours',
    description:
      'Technical assistance for public institutions, schools, and healthcare centers encountering government network, domain, or hardware challenges.',
    requirements: [
      'Official government email or administrative stamp from requesting office',
      'Technical incident description and location details',
      'Designated on-site focal person contact number',
    ],
    steps: [
      'Submit support ticket online or call helpline (+251 46 555 1234)',
      'Ticket assigned to Network & Infrastructure engineering desk within 4 hours',
      'Remote diagnostics conducted or field engineer dispatched',
      'Resolution sign-off and service restoration confirmation',
    ],
  },
  {
    id: 'SRV-004',
    name: 'Government Cloud & Data Hosting Service',
    category: 'Technology',
    timeframe: '7 working days',
    description:
      'Secure sovereign cloud hosting, automated data backup, and database provisioning for zonal public institutions and woreda administrations.',
    requirements: [
      'Approved digital transformation project charter',
      'System architecture document and storage requirement estimate',
      'Data classification and access control specifications',
    ],
    steps: [
      'Submit cloud provisioning request with architectural details',
      'Technical consultation with Database & Cloud Administration team',
      'Sandbox staging environment allocated for testing',
      'Security audit and production deployment to zonal server farm',
    ],
  },
  {
    id: 'SRV-005',
    name: 'Cybersecurity Audit & Information Security Assessment',
    category: 'Technology',
    timeframe: '10 working days',
    description:
      'Comprehensive vulnerability assessment, penetration testing, and security compliance verification for zonal government software systems.',
    requirements: [
      'Authorisation letter from head of requesting zonal organ',
      'Network topology map and system endpoint inventory',
      'Scheduled maintenance window for security scanning',
    ],
    steps: [
      'Scope definition and non-disclosure agreement confirmation',
      'Automated vulnerability scanning and manual penetration testing',
      'Detailed audit report delivered with classified risk ratings',
      'Remediation advisory and post-fix compliance re-test',
    ],
  },
  {
    id: 'SRV-006',
    name: 'Technology Incubation & Youth Innovation Support',
    category: 'Innovation',
    timeframe: '14 working days',
    description:
      'Incubation program offering mentorship, high-speed internet, workstation access, and seed grant connections for local software startups and hardware innovators.',
    requirements: [
      'Working prototype or demonstrative technological innovation',
      'Team of 1 to 5 members with resident identification',
      'Brief 2-page project pitch detailing problem and solution',
    ],
    steps: [
      'Submit innovation concept pitch through the portal',
      'Demonstration before the Zonal Technology Advisory Committee',
      'Selection and onboarding to Hossana Innovation Center',
      '6-month incubation, mentorship, and prototype commercialization',
    ],
  },
];

export const JOBS = [
  {
    id: 'JOB-001',
    title: 'Senior Full Stack Software Engineer',
    departmentId: 11,
    department: 'Software Engineering',
    type: 'Full-time',
    level: 'Senior',
    positions: 2,
    deadline: '2026-12-27',
    status: 'OPEN',
    description:
      'Lead the architecture, development, and scaling of citizen-facing digital services and automated civil service workflow platforms for Hadiya Zone.',
    requirements: [
      'BSc or MSc in Computer Science, Software Engineering, or Information Systems.',
      'Minimum 4 years experience with React, Node.js, and relational database systems (MySQL/PostgreSQL).',
      'Demonstrated expertise in RESTful API development, state management, and modern UI engineering.',
      'Understanding of software security, automated testing, and CI/CD pipelines.',
      'Strong commitment to public service ethics and collaborative team leadership.',
    ],
  },
  {
    id: 'JOB-002',
    title: 'Network Infrastructure Administrator',
    departmentId: 3,
    department: 'Network & Infrastructure',
    type: 'Full-time',
    level: 'Mid-level',
    positions: 1,
    deadline: '2026-11-21',
    status: 'OPEN',
    description:
      'Manage and expand the regional fiber-optic backbone, high-speed metropolitan area network (MAN), and data communication routing across 24 woreda offices.',
    requirements: [
      'BSc or Advanced Diploma in Computer Networking, Telecommunications, or Electrical Engineering.',
      'Hands-on experience configuring Cisco/Mikrotik routers, enterprise switches, and VLANs.',
      'Knowledge of fiber-optic splicing, microwave transmission, and network monitoring tools.',
      'Familiarity with Linux server administration and redundant power systems.',
      'Relevant network certifications (CCNA, MTCNA, or equivalent) advantageous.',
    ],
  },
  {
    id: 'JOB-003',
    title: 'Cybersecurity Officer',
    departmentId: 5,
    department: 'Cybersecurity & Quality Assurance',
    type: 'Full-time',
    level: 'Mid-level',
    positions: 1,
    deadline: '2026-12-15',
    status: 'OPEN',
    description:
      'Implement defensive security controls, conduct regular vulnerability scans, monitor security events, and enforce regional public data privacy standards.',
    requirements: [
      'BSc in Cybersecurity, Information Security, Computer Science, or related discipline.',
      'Understanding of OWASP vulnerabilities, network penetration testing, and firewall policies.',
      'Experience in security log analysis, incident response, and backup verification.',
      'Knowledge of public sector data protection regulations and ISO 27001 standards.',
      'Industry certifications (Security+, CEH, or CySA+) preferred.',
    ],
  },
  {
    id: 'JOB-004',
    title: 'Full Stack Developer',
    departmentId: 11,
    department: 'Software Engineering',
    type: 'Full-time',
    level: 'Entry-level',
    positions: 2,
    deadline: '2026-11-28',
    status: 'OPEN',
    description:
      'Build responsive web interfaces, assist in backend API integration, and maintain public data dashboards for various zonal executive directorates.',
    requirements: [
      'BSc or Diploma in Computer Science, Information Technology, or relevant field.',
      'Strong foundational knowledge of HTML5, CSS3, modern JavaScript (ES6+), and React.',
      'Familiarity with SQL database queries and Git version control.',
      'Eagerness to learn production civil service software systems and best practices.',
      'Strong analytical problem-solving skills and team communication.',
    ],
  },
  {
    id: 'JOB-005',
    title: 'Database & Cloud Systems Administrator',
    departmentId: 4,
    department: 'Database & Cloud Administration',
    type: 'Full-time',
    level: 'Senior',
    positions: 1,
    deadline: '2026-12-10',
    status: 'OPEN',
    description:
      'Administer high-availability MySQL/PostgreSQL databases, manage virtualized cloud server environments, and execute automated daily disaster recovery protocols.',
    requirements: [
      'BSc in Computer Science, Information Systems, or Database Technology.',
      '3+ years experience managing production database clusters, indexing, and replication.',
      'Hands-on experience with virtualization (Proxmox/VMware/KVM) and Linux system administration.',
      'Proven expertise in disaster recovery automation and backup validation.',
      'Demonstrated high integrity in handling confidential public records.',
    ],
  },
];

export const NEWS = [
  {
    id: 'ANN-001',
    category: 'Announcement',
    date: '2026-10-22',
    author: 'Besufekad Ermias',
    readTime: '2 min read',
    title: 'Welcome to Hadiya Science & IT Department HRMS Portal',
    excerpt:
      'The Department has officially launched its integrated digital HRMS and public information portal, consolidating public service delivery, applicant tracking, and civil service vacancies.',
    content: [
      'The Hadiya Zone Science and Technology Department has officially unveiled its new integrated portal, consolidating citizen-facing services, civil service career registries, and real-time application screening.',
      'Citizens and candidates can now monitor application stages directly using authenticated reference numbers or national identifiers without requiring prior account registration.',
      'This initiative represents a key milestone in our continuous commitment to digital-first government operations and merit-based administrative transparency.',
    ],
  },
  {
    id: 'ANN-002',
    category: 'Infrastructure',
    date: '2026-10-18',
    author: 'Network & Infrastructure Directorate',
    readTime: '3 min read',
    title: 'Woreda High-Speed Fiber Backbone Network Expansion Complete',
    excerpt:
      'High-speed fiber connectivity has been successfully deployed to 14 additional woreda administrative offices, linking educational and public service centers directly to the zonal network.',
    content: [
      'In collaboration with regional telecommunications partners, our Network & Infrastructure Directorate has completed the deployment of high-capacity optical fiber across 14 rural woredas in Hadiya Zone.',
      'The project delivers gigabit connectivity to woreda health offices, secondary schools, and agricultural extension departments, enabling real-time administrative reporting and public service digitization.',
      'Phase two of the initiative will focus on solar-backed telecom towers to guarantee uninterrupted service during grid maintenance.',
    ],
  },
  {
    id: 'ANN-003',
    category: 'Recruitment',
    date: '2026-10-15',
    author: 'Human Resources Division',
    readTime: '2 min read',
    title: '2026 Q4 Public Civil Service Recruitment Schedule Announced',
    excerpt:
      'Civil service career opportunities across software engineering, network administration, and cybersecurity are now officially open. Transparent examination timetables have been released.',
    content: [
      'The Department announces open recruitment for 5 key technical civil service positions across our Software Engineering, Network, and Cybersecurity Directorates.',
      'All qualified Ethiopian citizens are encouraged to apply directly online without any login requirement. Each applicant receives an authenticated tracking reference (HZ-XXXX) upon submission.',
      'Shortlisted candidates will be notified via SMS and through the real-time application tracking widget on this portal.',
    ],
  },
  {
    id: 'ANN-004',
    category: 'Policy',
    date: '2026-10-05',
    author: 'Cybersecurity Directorate',
    readTime: '4 min read',
    title: 'Regional Cybersecurity Compliance Framework Released for Public Offices',
    excerpt:
      'New mandatory information security standards and data handling directives have been published to protect public institutional networks and citizen records across Hadiya Zone.',
    content: [
      'The Cybersecurity & Quality Assurance Directorate has released the 2026 Zonal Information Security Directive, establishing baseline defense controls for all public offices in Hadiya Zone.',
      'Key provisions include mandatory multi-factor authentication, quarterly vulnerability auditing, and automated data backup protocols.',
      'The directive also establishes a Zonal Computer Emergency Response Desk (CERT) operating 24/7 to support local public institutions during security incidents.',
    ],
  },
  {
    id: 'ANN-005',
    category: 'Events',
    date: '2026-09-28',
    author: 'Zonal Innovation Desk',
    readTime: '3 min read',
    title: 'Youth STEM Innovation Bootcamp & Coding Fellowship in Hossana City',
    excerpt:
      'Over 180 secondary and university students gathered at Hossana Technology Center for a 2-week hands-on coding fellowship and agricultural robotics exhibition.',
    content: [
      'The annual Youth STEM Innovation Bootcamp concluded with outstanding project presentations focusing on smart irrigation monitoring, automated grain moisture sensors, and local language educational applications.',
      'Outstanding teams received research seed grants and six-month memberships to the Hossana Technology Incubation Center to continue refining their working prototypes.',
      'The department reaffirms its commitment to nurturing grassroots scientific talent across all communities in Hadiya Zone.',
    ],
  },
];

export const DOCUMENTS = [
  {
    id: 'DOC-001',
    name: 'Civil Service Employee Regulations & Code of Conduct 2026',
    category: 'Policies',
    year: '2026',
    size: '2.4 MB',
    date: '2026-10-24',
    downloads: 1420,
    description:
      'Official statutory regulations, professional conduct standards, and civil service ethics governing employees of Hadiya Zone Science and Technology Department.',
  },
  {
    id: 'DOC-002',
    name: 'Standard Job Application Supplementary Form (Form 04-ST)',
    category: 'Forms',
    year: '2026',
    size: '850 KB',
    date: '2026-10-18',
    downloads: 980,
    description:
      'Supplementary declaration form for civil service applicants verifying academic credentials, work experience certificates, and legal eligibility.',
  },
  {
    id: 'DOC-003',
    name: 'Citizen Service Delivery Charter & SLA Guidelines 2026/2027',
    category: 'Charters',
    year: '2026',
    size: '1.9 MB',
    date: '2026-09-30',
    downloads: 2150,
    description:
      'Public commitments, standard processing timelines, resolution escalation matrices, and service standards for all citizen-facing departmental workflows.',
  },
  {
    id: 'DOC-004',
    name: 'Technology Innovation Grant Application Handbook & Guidelines',
    category: 'Guidelines',
    year: '2026',
    size: '3.1 MB',
    date: '2026-09-15',
    downloads: 740,
    description:
      'Complete eligibility criteria, project budget templates, evaluation scorecards, and reporting requirements for scientific research funding applicants.',
  },
  {
    id: 'DOC-005',
    name: 'Woreda ICT Infrastructure Standard Specification Handbook',
    category: 'Guidelines',
    year: '2026',
    size: '2.7 MB',
    date: '2026-08-20',
    downloads: 620,
    description:
      'Technical guidelines and hardware procurement benchmarks for government networking, server deployment, solar backups, and computer workstations.',
  },
  {
    id: 'DOC-006',
    name: 'Public Data Governance & Information Security Directive',
    category: 'Policy',
    year: '2026',
    size: '1.6 MB',
    date: '2026-07-12',
    downloads: 1105,
    description:
      'Zonal executive directive establishing protocols for citizen data confidentiality, access control levels, and secure inter-agency data sharing.',
  },
];

export const FAQ = [
  {
    question: 'Can I apply for open civil service vacancies without creating an account?',
    answer:
      'Yes. The Hadiya Zone Science and Technology Department allows all qualified Ethiopian citizens to apply directly online without creating an account or logging in. Simply browse the Careers page, select an open vacancy, complete the application form, and attach your CV or resume. You will immediately receive a unique tracking reference (e.g. HZ-XXXX).',
  },
  {
    question: 'How do I track my recruitment application screening status?',
    answer:
      'You can track your application in real time on the Careers page using either your official application reference code (such as HZ-1042) or your registered National ID number. The tracker displays each of the 5 evaluation stages: Application Logged, Document Verification, Competency Exam, Department Interview, and Final Placement, complete with exam dates and panel comments.',
  },
  {
    question: 'How can our institution or woreda office request ICT technical assistance?',
    answer:
      'Government offices, schools, and healthcare institutions can submit a formal service request through the Services page under "Woreda Connectivity & Institutional ICT Helpdesk", or contact our central helpdesk directly at +251 46 555 1234. Technical support tickets are assigned within 4 hours.',
  },
  {
    question: 'Where is the departmental executive office located in Hossana?',
    answer:
      'Our zonal headquarters is situated in Hossana City, Kebele 02, adjacent to the Hadiya Zonal Administration Complex, Central Ethiopia Regional State. Our public citizen service desks are open Monday through Friday from 8:30 AM to 5:30 PM.',
  },
  {
    question: 'Are public services and digital skills training free of charge?',
    answer:
      'Yes. All citizen digital literacy training, student STEM fellowships, public document downloads, and civil service recruitment applications are 100% free of charge as part of our constitutional public service mandate.',
  },
];

export const NEWS_CATEGORIES = ['All', 'Announcement', 'Infrastructure', 'Recruitment', 'Policy', 'Events'];

export const JOB_TYPES = ['All', 'Full-time', 'Part-time', 'Contract'];

export const JOB_LEVELS = ['All', 'Entry-level', 'Mid-level', 'Senior'];

export const DOCUMENT_CATEGORIES = ['All', 'Policies', 'Forms', 'Charters', 'Guidelines', 'Policy'];

export const SERVICE_CATEGORIES = ['All', 'Research', 'Training', 'Public Service', 'Technology', 'Innovation'];
