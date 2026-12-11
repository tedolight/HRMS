import { dataStore } from '../../database/dataStore.js';

export class VacancyService {
  static getVacancies(filters = {}) {
    return dataStore.getVacancies(filters);
  }

  static getVacancyById(id) {
    const vacancy = dataStore.getVacancyById(id);
    if (!vacancy) {
      throw new Error(`Vacancy with ID "${id}" was not found.`);
    }
    return vacancy;
  }

  static getDepartments() {
    return dataStore.getVacancyDepartments();
  }
}

