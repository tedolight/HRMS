import { Router } from 'express';
import {
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  getDocuments,
  createDocument,
  deleteDocument,
  getServices,
  createOrUpdateService,
  deleteService,
  getEnquiries,
  updateEnquiryStatus,
  getReports,
  createReport,
} from '../../controllers/admin/communication.controller.js';

const router = Router();

// Announcements
router.get('/announcements', getAnnouncements);
router.post('/announcements', createAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

// Documents
router.get('/documents', getDocuments);
router.post('/documents', createDocument);
router.delete('/documents/:id', deleteDocument);

// Services
router.get('/services', getServices);
router.post('/services', createOrUpdateService);
router.delete('/services/:id', deleteService);

// Citizen Enquiries
router.get('/enquiries', getEnquiries);
router.patch('/enquiries/:id/status', updateEnquiryStatus);

// Reports
router.get('/reports', getReports);
router.post('/reports', createReport);

export default router;

