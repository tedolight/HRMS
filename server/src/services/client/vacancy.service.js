import { JobPostingModel } from '../../models/recruitment/jobPosting.model.js';

export class VacancyService {
  static async getVacancies(filters = {}) {
    return JobPostingModel.getAll(filters);
  }

  static async getVacancyById(id) {
    const vacancy = await JobPostingModel.getById(id);
    if (!vacancy) {
      throw new Error(`Vacancy with ID "${id}" was not found.`);
    }
    return vacancy;
  }

  static async getDepartments() {
    return JobPostingModel.getDepartments();
  }
}
