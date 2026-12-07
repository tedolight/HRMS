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
import { AdminDashboardService } from '../../services/admin/dashboard.service.js';
import { NotificationModel } from '../../models/notification/notification.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const overview = await AdminDashboardService.getClientOverview();
    return sendSuccess(
      res,
      {
        service: 'Hadiya Zone Science & Technology Department Client Backend API',
        version: '2.0.0',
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
  } catch (err) {
    return sendError(res, err.message || 'Unable to load client API directory.', 500);
  }
});

router.use('/vacancies', vacancyRoutes);
router.use('/applications', applicationRoutes);
router.use('/news', newsRoutes);
router.use('/documents', documentRoutes);
router.use('/services', publicServiceRoutes);
router.use('/public-services', publicServiceRoutes);
router.use('/enquiries', enquiryRoutes);

router.get('/departments', getDepartments);
router.get('/departments/:id', getDepartmentById);

router.get('/overview', getPortalOverview);
router.get('/portal/summary', getPortalOverview);

router.get('/notifications', async (_req, res) => {
  try {
    const publicList = await NotificationModel.getPublic();
    return sendSuccess(res, publicList, 'Public notifications retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to load public notifications.', 500);
  }
});

router.put('/notifications/:id/read', async (req, res) => {
  try {
    const publicList = await NotificationModel.getPublic();
    const isPublic = publicList.some((n) => String(n.id) === String(req.params.id) || String(n.dbId) === String(req.params.id));
    if (!isPublic) {
      return sendError(res, 'Public notification not found.', 404);
    }
    const updated = await NotificationModel.markRead(req.params.id);
    return sendSuccess(res, updated, 'Notification marked as read.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update notification.', 500);
  }
});

export default router;
