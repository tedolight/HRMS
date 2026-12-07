import { NewsModel } from '../../models/public/news.model.js';
import { DocumentModel } from '../../models/public/document.model.js';
import { PublicServiceModel } from '../../models/public/publicService.model.js';
import { EnquiryModel } from '../../models/public/enquiry.model.js';
import { ReportModel } from '../../models/report/report.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getAnnouncements = async (_req, res) => {
  try {
    const news = await NewsModel.getAll();
    const announcements = news.map((item) => ({
      id: String(item.id),
      title: item.title,
      content: Array.isArray(item.content) ? item.content.join('\n\n') : item.excerpt || '',
      targetAudience: item.targetAudience || 'ALL',
      postedBy: item.postedBy || item.author || 'HR Management',
      date: item.date,
      category: item.category || 'Announcement',
    }));
    return sendSuccess(res, announcements, 'Announcements retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to retrieve announcements.', 500);
  }
};

export const createAnnouncement = async (req, res) => {
  try {
    const { title, content, category, targetAudience, postedBy, date } = req.body || {};
    if (!title || !content) {
      return sendError(res, 'Title and content are required.', 400);
    }
    const ann = await NewsModel.create({
      title,
      content,
      category: category || 'Announcement',
      targetAudience: targetAudience || 'ALL',
      postedBy: postedBy || req.user?.name || 'HR Management',
      date,
    });
    const formattedAnn = {
      id: String(ann.id),
      title: ann.title,
      content: Array.isArray(ann.content) ? ann.content.join('\n\n') : ann.excerpt,
      targetAudience: ann.targetAudience,
      postedBy: ann.postedBy,
      date: ann.date,
      category: ann.category,
    };
    return sendSuccess(res, formattedAnn, 'Announcement published and synced with client portal.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to create announcement.', 400);
  }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    const deleted = await NewsModel.delete(req.params.id);
    if (!deleted) {
      return sendError(res, `Announcement "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, null, 'Announcement deleted.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete announcement.', 500);
  }
};

export const getDocuments = async (_req, res) => {
  try {
    const docs = await DocumentModel.getAll();
    return sendSuccess(res, docs, 'Official documents retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to retrieve documents.', 500);
  }
};

export const createDocument = async (req, res) => {
  try {
    const { name, title } = req.body || {};
    if (!name && !title) {
      return sendError(res, 'Document title is required.', 400);
    }
    const doc = await DocumentModel.create(req.body);
    return sendSuccess(res, doc, 'Document published and live for citizen download.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to create document.', 400);
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const deleted = await DocumentModel.delete(req.params.id);
    if (!deleted) {
      return sendError(res, `Document "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, null, 'Document removed.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete document.', 500);
  }
};

export const getServices = async (_req, res) => {
  try {
    const services = await PublicServiceModel.getAll();
    return sendSuccess(res, services, 'Public services retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to retrieve services.', 500);
  }
};

export const createOrUpdateService = async (req, res) => {
  try {
    const { name, title } = req.body || {};
    if (!name && !title) {
      return sendError(res, 'Service title is required.', 400);
    }
    const srv = await PublicServiceModel.save(req.body);
    return sendSuccess(res, srv, 'Public service charter saved and live on portal.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to save public service.', 400);
  }
};

export const deleteService = async (req, res) => {
  try {
    const deleted = await PublicServiceModel.delete(req.params.id);
    if (!deleted) {
      return sendError(res, `Service "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, null, 'Public service deleted.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete public service.', 500);
  }
};

export const getEnquiries = async (_req, res) => {
  try {
    const enquiries = await EnquiryModel.getAll();
    return sendSuccess(res, { count: enquiries.length, enquiries }, 'Citizen enquiries retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to retrieve enquiries.', 500);
  }
};

export const updateEnquiryStatus = async (req, res) => {
  try {
    const { status } = req.body || {};
    const updated = await EnquiryModel.updateStatus(
      req.params.id,
      status || 'Resolved',
      req.user?.userId || null
    );
    if (!updated) {
      return sendError(res, `Enquiry "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, updated, 'Enquiry status updated.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update enquiry status.', 400);
  }
};

export const getReports = async (_req, res) => {
  try {
    const reports = await ReportModel.getAll();
    return sendSuccess(res, reports, 'Audit reports retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to load reports.', 500);
  }
};

export const createReport = async (req, res) => {
  try {
    const { title, category, summary, format } = req.body || {};
    if (!title) {
      return sendError(res, 'Report title is required.', 400);
    }
    const rep = await ReportModel.add({ title, category, summary, format });
    return sendSuccess(res, rep, 'Report generated successfully.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to create report.', 400);
  }
};
