export const getInitials = (name) => {
  if (!name) return 'E';
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

