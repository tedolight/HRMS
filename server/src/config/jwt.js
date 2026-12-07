import 'dotenv/config';

export const JWT_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET !== 'we will use a strong secret key later'
    ? process.env.JWT_SECRET
    : process.env.JWT_SECRET || 'hadiya-hrms-dev-jwt-secret-change-in-prod';

if (
  process.env.NODE_ENV === 'production' &&
  (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'we will use a strong secret key later')
) {
  console.warn('[Security Warning] JWT_SECRET is using a weak or default value in production!');
}

export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
