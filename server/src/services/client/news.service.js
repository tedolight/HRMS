import { NewsModel } from '../../models/public/news.model.js';

export class NewsService {
  static async getNews(filters = {}) {
    return NewsModel.getAll(filters);
  }

  static async getNewsById(id) {
    const item = await NewsModel.getById(id);
    if (!item) {
      throw new Error(`News announcement with ID "${id}" was not found.`);
    }
    return item;
  }

  static getCategories() {
    return ['All', 'Announcement', 'Policy', 'Recruitment', 'Press Release', 'Events'];
  }
}
