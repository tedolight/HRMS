import { requireSession, endSession } from '../../services/auth/session.js';
import { registerApplicant, loginApplicant } from '../../controllers/client/applicantAuth.controller.js';
import { Router } from 'express';
import vacancyRoutes from './vacancy.routes.js';
import applicationRoutes from './application.routes.js';
import newsRoutes from './news.routes.js';
import documentRoutes from './document.routes.js';
import publicServiceRoutes from './publicService.routes.js';
import enquiryRoutes from './enquiry.routes.js';
import {
  getDepartments,
  getDepartmentById,
  getPortalOverview,
  getPublicProfile,
} from '../../controllers/client/portal.controller.js';
import { dataStore } from '../../models/dataStore.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { getPublicNotifications, getApplicantNotifications } from '../../controllers/client/notification.controller.js';

const router = Router();
router.post('/auth/register', registerApplicant);
router.post('/auth/login', loginApplicant);
router.get('/auth/me', requireSession('applicant'), (req, res) => {
  const { id, name, email, phone } = req.account;
  return sendSuccess(res, { id, name, email, phone });
});
router.post('/auth/logout', endSession('applicant'));

// Root Client API Index (http://localhost:3000/api/client)
router.get('/', (req, res) => {
  const overview = dataStore.getOverview();
  return sendSuccess(
    res,
    {
      service: 'Hadiya Zone Science & Technology Department Client Backend API',
      version: '1.0.0',
      status: 'operational',
      overview,
      endpoints: {
        overview: '/api/client/overview',
        publicProfile: '/api/client/portal/profile',
        notifications: '/api/client/notifications',
        vacancies: {
          list: '/api/client/vacancies',
          departments: '/api/client/vacancies/departments',
          single: '/api/client/vacancies/:id',
        },
        applications: {
          submit: 'POST /api/client/applications',
          track: '/api/client/applications/track/:refOrNationalId',
          registry: '/api/client/applications',
        },
        news: {
          list: '/api/client/news',
          categories: '/api/client/news/categories',
          single: '/api/client/news/:id',
        },
        documents: {
          list: '/api/client/documents',
          categories: '/api/client/documents/categories',
          single: '/api/client/documents/:id',
          download: 'POST /api/client/documents/:id/download',
        },
        services: {
          list: '/api/client/services',
          categories: '/api/client/services/categories',
          single: '/api/client/services/:id',
        },
        departments: {
          list: '/api/client/departments',
          single: '/api/client/departments/:id',
        },
        enquiries: {
          submit: 'POST /api/client/enquiries',
          track: '/api/client/enquiries/:ticketId',
        },
      },
    },
    'Client API directory retrieved successfully.'
  );
});

// Sub-routes for client portal modules
router.use('/vacancies', vacancyRoutes);
router.use('/applications', applicationRoutes);
router.use('/news', newsRoutes);
router.use('/documents', documentRoutes);
router.use('/services', publicServiceRoutes);
router.use('/public-services', publicServiceRoutes);
router.use('/enquiries', enquiryRoutes);

// Executive Directorates
router.get('/departments', getDepartments);
router.get('/departments/:id', getDepartmentById);

// Public Portal Indicators & Summary
router.get('/overview', getPortalOverview);
router.get('/portal/summary', getPortalOverview);
router.get('/portal/profile', getPublicProfile);

router.get('/notifications', getPublicNotifications);
router.get('/notifications/mine', requireSession('applicant'), getApplicantNotifications);

export default router;
