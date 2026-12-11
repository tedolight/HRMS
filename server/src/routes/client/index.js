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
} from '../../controllers/client/portal.controller.js';
import { dataStore } from '../../database/dataStore.js';
import { sendSuccess } from '../../utils/apiResponse.js';

const router = Router();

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

// Public Notifications Feed
router.get('/notifications', (req, res) => {
  const all = dataStore.getNotifications();
  const publicList = all.filter(
    (n) => !n.audience || n.audience === 'ALL' || n.audience === 'PUBLIC',
  );
  return sendSuccess(res, publicList, 'Public notifications retrieved.');
});

router.put('/notifications/:id/read', (req, res) => {
  const updated = dataStore.markNotificationRead(req.params.id);
  return sendSuccess(res, updated, 'Notification marked as read.');
});

export default router;
