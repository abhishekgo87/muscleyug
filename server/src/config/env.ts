import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const corsOrigins = (process.env.CORS_ORIGIN ?? '').split(',').map((o) => o.trim()).filter(Boolean);

export const env = {
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET ?? '',
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? '',
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  // Any site may call the API in development; in production only the listed ones.
  corsOrigin: corsOrigins.length ? corsOrigins : !isProduction
};
