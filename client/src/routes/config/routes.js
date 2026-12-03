import { lazy } from 'react';

const HomePage = lazy(() => import('../../pages/Home/HomePage'));
const AboutPage = lazy(() => import('../../pages/About/AboutPage'));
const DepartmentsPage = lazy(() => import('../../pages/Departments/DepartmentsPage'));
const ServicesPage = lazy(() => import('../../pages/Services/ServicesPage'));
const CareersPage = lazy(() => import('../../pages/Careers/CareersPage'));
const NewsPage = lazy(() => import('../../pages/News/NewsPage'));
const DocumentsPage = lazy(() => import('../../pages/Documents/DocumentsPage'));
const ContactPage = lazy(() => import('../../pages/Contact/ContactPage'));
const NotificationsPage = lazy(() => import('../../pages/Notifications/Notifications'));
const SignInPage = lazy(() => import('../../pages/Auth/SignIn'));
const SignUpPage = lazy(() => import('../../pages/Auth/SignUp'));

/**
 * Route configuration array for the public portal.
 * Maps URL paths to lazy-loaded page components based on the client folder structure.
 */
const routes = [
  {
    path: '/',
    element: HomePage,
    title: 'Home',
  },
  {
    path: '/about',
    element: AboutPage,
    title: 'About Us',
  },
  {
    path: '/departments',
    element: DepartmentsPage,
    title: 'Departments',
  },
  {
    path: '/services',
    element: ServicesPage,
    title: 'Public Services',
  },
  {
    path: '/careers',
    element: CareersPage,
    title: 'Careers & Vacancies',
  },
  {
    path: '/apply',
    element: CareersPage,
    title: 'Apply Now',
  },
  {
    path: '/news',
    element: NewsPage,
    title: 'News & Announcements',
  },
  {
    path: '/documents',
    element: DocumentsPage,
    title: 'Public Documents',
  },
  {
    path: '/contact',
    element: ContactPage,
    title: 'Contact Us',
  },
  {
    path: '/notifications',
    element: NotificationsPage,
    title: 'Notifications',
  },
  {
    path: '/login',
    element: SignInPage,
    title: 'Sign In',
  },
  {
    path: '/register',
    element: SignUpPage,
    title: 'Create Account',
  },
  {
    path: '*',
    element: HomePage,
    title: 'Home',
  },
];

export default routes;
