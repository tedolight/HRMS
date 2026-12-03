import { dataStore } from '../../database/dataStore.js';

export class NewsService {
  static getNews(filters = {}) {
    return dataStore.getNews(filters);
  }

  static getNewsById(id) {
    const item = dataStore.getNewsById(id);
    if (!item) {
      throw new Error(`News announcement with ID "${id}" was not found.`);
    }
    return item;
  }

  static getCategories() {
    return ['All', 'Announcement', 'Policy', 'Recruitment', 'Press Release', 'Events'];
  }
}

