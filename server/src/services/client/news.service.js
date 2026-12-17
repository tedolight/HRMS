import { dataStore } from "../../models/dataStore.js";

export class NewsService {
  static getNews(filters = {}) {
    return dataStore.getPublicNews(filters);
  }

  static getNewsById(id) {
    const item = dataStore.getNewsById(id);
    if (item?.targetAudience !== "PUBLIC") {
      throw new Error(`News announcement with ID "${id}" was not found.`);
    }
    return item;
  }

  static getCategories() {
    return [
      "All",
      "Announcement",
      "Policy",
      "Recruitment",
      "Press Release",
      "Events",
    ];
  }
}
