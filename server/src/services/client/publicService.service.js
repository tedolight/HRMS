import { dataStore } from "../../models/dataStore.js";

export class PublicServiceService {
  static getServices(filters = {}) {
    return dataStore.getServices(filters);
  }

  static getServiceById(id) {
    const service = dataStore.getServiceById(id);
    if (!service) {
      throw new Error(`Public service with ID "${id}" was not found.`);
    }
    return service;
  }

  static getCategories() {
    return [
      "All",
      "Research",
      "Training",
      "Public Service",
      "Innovation",
      "Infrastructure",
    ];
  }
}
