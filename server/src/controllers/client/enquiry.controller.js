import { EnquiryService } from '../../services/client/enquiry.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const submitEnquiry = async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const result = await EnquiryService.submitEnquiry(req.body);
    return sendSuccess(res, result, 'Your enquiry has been received and logged.', 201);
  } catch (error) {
    return sendError(res, error.status ? error.message : 'Unable to submit your enquiry. Please try again.', error.status || 500);
  }
};

export const getEnquiryStatus = async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const { ticketId } = req.params;
    const enquiry = EnquiryService.getEnquiryStatus(ticketId);
    if (!enquiry) {
      return sendError(res, `No enquiry ticket found matching "${ticketId}".`, 404);
    }
    return sendSuccess(res, enquiry, 'Enquiry status retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

