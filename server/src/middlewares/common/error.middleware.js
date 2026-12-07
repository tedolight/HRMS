import { sendError } from '../../utils/apiResponse.js';

export const errorHandler = (err, req, res, _next) => {
  console.error('[Backend Error]:', err);
  const status = err.status || err.statusCode || 500;
  return sendError(res, err.message || 'Internal Server Error', status);
};

export default errorHandler;
