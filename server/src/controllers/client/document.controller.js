import { DocumentService } from '../../services/client/document.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getDocuments = async (req, res) => {
  try {
    const { q, category } = req.query;
    const docs = await DocumentService.getDocuments({ q, category });
    return sendSuccess(res, docs, `Retrieved ${docs.length} public documents.`);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

export const getDocumentById = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await DocumentService.getDocumentById(id);
    return sendSuccess(res, doc, 'Document details retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 404);
  }
};

export const recordDownload = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await DocumentService.recordDownload(id);
    return sendSuccess(res, doc, 'Download logged successfully.');
  } catch (error) {
    return sendError(res, error.message, 404);
  }
};

export const getCategories = async (_req, res) => {
  try {
    const categories = DocumentService.getCategories();
    return sendSuccess(res, categories, 'Document categories retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};
