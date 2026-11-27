const DEFAULT_DEV_SECRET = 'rudran_jwt_secret_key_2026';

let warned = false;

/**
 * Returns the JWT signing secret from environment variables,
 * logging a warning in production if JWT_SECRET is not configured.
 */
const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== '') {
    return process.env.JWT_SECRET.trim();
  }

  if (process.env.NODE_ENV === 'production' && !warned) {
    warned = true;
    console.warn('⚠️ WARNING: JWT_SECRET is not set in production environment!');
  }

  return DEFAULT_DEV_SECRET;
};

module.exports = { getJwtSecret };
