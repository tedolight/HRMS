import { dataStore } from '../../models/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

// --- ANNOUNCEMENTS ---
function announcementAudience(value) {
  if (value === 'PUBLIC') return 'PUBLIC';
  if (value === 'DEPARTMENT_HEAD' || value === 'Department Heads' || value === 'Team Leaders') return 'DEPARTMENT_HEAD';
  return 'EMPLOYEES';
}

export const getAnnouncements = (req, res) => {
  const news = dataStore.getNews();
  const announcements = news.map((item) => {
    let content = '';
    if (typeof item.content === 'string') {
      content = item.content;
    } else if (Array.isArray(item.content)) {
      content = item.content.join('\n\n');
    } else {
      content = item.excerpt || '';
    }

    return {
      id: String(item.id),
      title: item.title,
      content: content || item.excerpt || 'Official notice details.',
      targetAudience: announcementAudience(item.targetAudience),
      postedBy: item.postedBy || item.author || 'Besufekad Ermias',
      date: item.date || new Date().toISOString().split('T')[0],
      category: item.category || 'Announcement',
    };
  });
  return sendSuccess(res, announcements, 'Announcements retrieved.');
};

export const createAnnouncement = async (req, res) => {
  const { title, content, category, targetAudience, postedBy, date } = req.body;
  if (!title || !content) {
    return sendError(res, 'Title and content are required.', 400);
  }

  const ann = await dataStore.change(() => dataStore.saveAnnouncement({
    title,
    content,
    category: category || 'Announcement',
    targetAudience: announcementAudience(targetAudience),
    postedBy: postedBy || 'Besufekad Ermias',
    author: postedBy || 'Besufekad Ermias',
    date: date || new Date().toISOString().split('T')[0],
  }));

  const formattedAnn = {
    id: String(ann.id),
    title: ann.title,
    content: typeof ann.content === 'string' ? ann.content : (Array.isArray(ann.content) ? ann.content.join('\n\n') : ann.excerpt),
    targetAudience: ann.targetAudience,
    postedBy: ann.postedBy,
    date: ann.date,
    category: ann.category,
  };

  return sendSuccess(res, formattedAnn, 'Announcement published.', 201);
};

export const deleteAnnouncement = async (req, res) => {
  const deleted = await dataStore.change(() => dataStore.deleteAnnouncement(req.params.id));
  if (!deleted) {
    return sendError(res, `Announcement "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Announcement deleted.');
};

// --- GOVERNANCE DOCUMENTS ---
export const getDocuments = (req, res) => {
  const docs = dataStore.getDocuments();
  return sendSuccess(res, docs, 'Official documents retrieved.');
};

export const createDocument = async (req, res) => {
  const { name, title, category, audience, type, fileType, size, fileSize, fileName, fileDataUrl, description } = req.body;
  if (!name && !title) {
    return sendError(res, 'Document title is required.', 400);
  }

  const doc = await dataStore.change(() => dataStore.saveDocument({
    name: name || title,
    title: title || name,
    category: category || 'Guidelines',
    audience: audience || 'Public & Staff',
    type: type || fileType || 'PDF',
    fileType: fileType || type || 'PDF',
    size: size || fileSize || '2.0 MB',
    fileSize: fileSize || size || '2.0 MB',
    fileName: fileName || '',
    fileDataUrl: fileDataUrl || '',
    description: description || 'Certified governance document.',
  }));

  return sendSuccess(res, doc, 'Document published and live for citizen download.', 201);
};

export const deleteDocument = async (req, res) => {
  const deleted = await dataStore.change(() => dataStore.deleteDocument(req.params.id));
  if (!deleted) {
    return sendError(res, `Document "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Document removed.');
};

// --- PUBLIC SERVICES ---
export const getServices = (req, res) => {
  const services = dataStore.getServices();
  return sendSuccess(res, services, 'Public services retrieved.');
};

export const createOrUpdateService = async (req, res) => {
  const { id, name, title, category, timeframe, description, requirements, steps } = req.body;
  if (!name && !title) {
    return sendError(res, 'Service title is required.', 400);
  }

  const srv = await dataStore.change(() => dataStore.saveService({
    id,
    name: name || title,
    category: category || 'Public Service',
    timeframe: timeframe || '3-5 working days',
    description: description || '',
    requirements: requirements || ['Citizen identification'],
    steps: steps || ['Submit online or at zonal office'],
  }));

  return sendSuccess(res, srv, 'Public service charter saved and live on portal.', 201);
};

export const deleteService = async (req, res) => {
  const deleted = await dataStore.change(() => dataStore.deleteService(req.params.id));
  if (!deleted) {
    return sendError(res, `Service "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Public service deleted.');
};

// --- CITIZEN ENQUIRIES ---
export const getEnquiries = (req, res) => {
  const enquiries = dataStore.getEnquiries();
  return sendSuccess(res, { count: enquiries.length, enquiries }, 'Citizen enquiries retrieved.');
};

export const updateEnquiryStatus = async (req, res) => {
  const { status } = req.body;
  const updated = await dataStore.change(() => dataStore.updateEnquiryStatus(req.params.id, status || 'Resolved'));
  if (!updated) {
    return sendError(res, `Enquiry "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, updated, 'Enquiry status updated.');
};

// --- REPORTS ---
export const getReports = (req, res) => {
  const reports = dataStore.getReports();
  return sendSuccess(res, reports, 'Audit reports retrieved.');
};

export const createReport = async (req, res) => {
  const { title, category, summary, format } = req.body;
  if (!title) {
    return sendError(res, 'Report title is required.', 400);
  }

  const rep = await dataStore.change(() => dataStore.addReport({ title, category, summary, format }));
  return sendSuccess(res, rep, 'Report generated successfully.', 201);
};

