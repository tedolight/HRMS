import { PublicServiceModel } from '../../models/public/publicService.model.js';

export class PublicServiceService {
  static async getServices(filters = {}) {
    return PublicServiceModel.getAll(filters);
  }

  static async getServiceById(id) {
    const service = await PublicServiceModel.getById(id);
    if (!service) {
      throw new Error(`Public service with ID "${id}" was not found.`);
    }
    return service;
  }

  static getCategories() {
    return ['All', 'Research', 'Training', 'Public Service', 'Innovation', 'Infrastructure'];
  }
}
