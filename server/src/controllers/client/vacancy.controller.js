import { VacancyService } from '../../services/client/vacancy.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getVacancies = async (req, res) => {
  try {
    const { q, department, status } = req.query;
    const vacancies = await VacancyService.getVacancies({ q, department, status });
    return sendSuccess(res, vacancies, `Retrieved ${vacancies.length} vacancies.`);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

export const getVacancyById = async (req, res) => {
  try {
    const { id } = req.params;
    const vacancy = await VacancyService.getVacancyById(id);
    return sendSuccess(res, vacancy, 'Vacancy details retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 404);
  }
};

export const getVacancyDepartments = async (_req, res) => {
  try {
    const departments = await VacancyService.getDepartments();
    return sendSuccess(res, departments, 'Vacancy departments retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};
