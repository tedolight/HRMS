/**
 * Reference number generator for applications and enquiries
 */

export const generateApplicationRef = () => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `HZ-${randomNum}`;
};

export const generateEnquiryTicket = () => {
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `ENQ-${randomNum}`;
};

