import { DocumentModel } from '../../models/public/document.model.js';

export class DocumentService {
  static async getDocuments(filters = {}) {
    return DocumentModel.getAll(filters);
  }

  static async getDocumentById(id) {
    const doc = await DocumentModel.getById(id);
    if (!doc) {
      throw new Error(`Document with ID "${id}" was not found.`);
    }
    return doc;
  }

  static async recordDownload(id) {
    const doc = await DocumentModel.incrementDownloads(id);
    if (!doc) {
      throw new Error(`Document with ID "${id}" was not found.`);
    }
    return doc;
  }

  static getCategories() {
    return ['All', 'Policies', 'Forms', 'Charters', 'Guidelines', 'Directives', 'Reports'];
  }
}
