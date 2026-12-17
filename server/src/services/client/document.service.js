import { dataStore } from '../../models/dataStore.js';

export class DocumentService {
  static getDocuments(filters = {}) {
    return dataStore.getDocuments(filters);
  }

  static getDocumentById(id) {
    const doc = dataStore.getDocumentById(id);
    if (!doc) {
      throw new Error(`Document with ID "${id}" was not found.`);
    }
    return doc;
  }

  static async recordDownload(id) {
    const doc = await dataStore.change(() => dataStore.incrementDocDownloads(id));
    if (!doc) {
      throw new Error(`Document with ID "${id}" was not found.`);
    }
    return doc;
  }

  static getCategories() {
    return ['All', 'Policies', 'Forms', 'Charters', 'Guidelines', 'Reports'];
  }
}

