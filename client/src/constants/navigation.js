import {
  Home,
  Briefcase,
  FileText,
  Users,
  Phone,
  Info,
  HelpCircle,
  Shield,
  BookOpen,
  Building2,
  ClipboardList,
  UserPlus,
  Search,
  Bell,
} from "lucide-react";

/**
 * Main navigation links for the portal header.
 */
export const navigationLinks = [
  {
    label: "Home",
    path: "/",
    icon: Home,
  },
  {
    label: "About",
    path: "/about",
    icon: Info,
  },
  {
    label: "Services",
    path: "/services",
    icon: Building2,
    children: [
      { label: "Employee Services", path: "/services/employee" },
      { label: "Recruitment", path: "/services/recruitment" },
      { label: "Training & Development", path: "/services/training" },
      { label: "Benefits & Compensation", path: "/services/benefits" },
    ],
  },
  {
    label: "Jobs",
    path: "/jobs",
    icon: Briefcase,
  },
  {
    label: "Resources",
    path: "/resources",
    icon: BookOpen,
    children: [
      { label: "Forms & Documents", path: "/resources/forms" },
      { label: "Policies", path: "/resources/policies" },
      { label: "FAQs", path: "/resources/faqs" },
    ],
  },
  {
    label: "Contact",
    path: "/contact",
    icon: Phone,
  },
];

/**
 * Footer navigation sections.
 */
export const footerLinks = {
  quickLinks: [
    { label: "Home", path: "/" },
    { label: "About Us", path: "/about" },
    { label: "Job Openings", path: "/jobs" },
    { label: "Contact Us", path: "/contact" },
  ],
  services: [
    { label: "Employee Services", path: "/services/employee" },
    { label: "Recruitment", path: "/services/recruitment" },
    { label: "Training Programs", path: "/services/training" },
    { label: "Benefits Info", path: "/services/benefits" },
  ],
  resources: [
    { label: "Forms & Documents", path: "/resources/forms" },
    { label: "HR Policies", path: "/resources/policies" },
    { label: "FAQs", path: "/resources/faqs" },
    { label: "Help Center", path: "/help" },
  ],
  legal: [
    { label: "Privacy Policy", path: "/privacy" },
    { label: "Terms of Service", path: "/terms" },
    { label: "Accessibility", path: "/accessibility" },
  ],
};

/**
 * Quick access items for the homepage or sidebar.
 */
export const quickAccessItems = [
  {
    label: "Browse Jobs",
    description: "View current job openings and career opportunities",
    path: "/jobs",
    icon: Search,
    color: "primary",
  },
  {
    label: "Apply Now",
    description: "Submit your application for open positions",
    path: "/jobs",
    icon: UserPlus,
    color: "accent",
  },
  {
    label: "Check Status",
    description: "Track your application status online",
    path: "/application-status",
    icon: ClipboardList,
    color: "navy",
  },
  {
    label: "Employee Portal",
    description: "Access the employee self-service portal",
    path: "/login",
    icon: Users,
    color: "primary",
  },
  {
    label: "Download Forms",
    description: "Access HR forms and official documents",
    path: "/resources/forms",
    icon: FileText,
    color: "accent",
  },
  {
    label: "Announcements",
    description: "View latest news and announcements",
    path: "/announcements",
    icon: Bell,
    color: "navy",
  },
];

